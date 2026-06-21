const express = require('express');
const cors = require('cors');
const { connectDb } = require('./db');
const path = require('path');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

let db;

const validTables = {
  'access': 'access_exception_requests',
  'firewall': 'firewall_requests',
  'newhire': 'newhire_requests',
  'vendor': 'vendor_requests',
  'emergency': 'emergency_requests'
};

// API Routes

app.post('/api/login', async (req, res) => {
  const { email, password, role } = req.body;
  try {
    const user = await db.get('SELECT * FROM users WHERE email = ? AND role = ?', [email, role]);
    if (user && password === 'password123') {
      res.json(user);
    } else {
      res.status(401).json({ error: 'Invalid credentials or role mismatch' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET employee details for auto-fetch
app.get('/api/employees/:empId', async (req, res) => {
  try {
    const emp = await db.get('SELECT * FROM employees WHERE emp_id = ?', [req.params.empId]);
    if (emp) res.json(emp);
    else res.status(404).json({ error: 'Employee not found' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET all requests of a specific type
app.get('/api/requests/:type/all', async (req, res) => {
  const { type } = req.params;
  const table = validTables[type];
  if (!table) return res.status(400).json({ error: 'Invalid type' });
  
  try {
    const results = await db.all('SELECT r.*, u.name as user_name FROM ' + table + ' r JOIN users u ON r.user_id = u.id ORDER BY r.created_at DESC');
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET all requests across all tables for Approval Dashboard and User Tracking
app.get('/api/all-requests', async (req, res) => {
  const userId = req.query.userId;
  const role = req.query.role;
  
  try {
    let allRequests = [];
    
    for (const [type, table] of Object.entries(validTables)) {
      let query = `
        SELECT r.*, '${type}' as type, u.name as user_name, u.department
        FROM ${table} r
        JOIN users u ON r.user_id = u.id
      `;
      let params = [];
      
      if (role === 'User') {
        query += ' WHERE r.user_id = ?';
        params.push(userId);
      }
      // Approval Team sees all
      
      const results = await db.all(query, params);
      allRequests = allRequests.concat(results);
    }
    
    // Sort by created_at descending
    allRequests.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(allRequests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET specific request details
app.get('/api/requests/:type/:id', async (req, res) => {
  const { type, id } = req.params;
  const table = validTables[type];
  if (!table) return res.status(400).json({ error: 'Invalid request type' });

  try {
    const request = await db.get(`
      SELECT r.*, u.name as user_name, '${type}' as type 
      FROM ${table} r
      JOIN users u ON r.user_id = u.id
      WHERE r.id = ?
    `, [id]);

    if (!request) return res.status(404).json({ error: 'Not found' });

    const approvals = await db.all('SELECT * FROM approvals WHERE request_type = ? AND request_id = ? ORDER BY timestamp ASC', [type, id]);
    res.json({ ...request, approvals });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST new request (Generic handler)
app.post('/api/requests/:type', async (req, res) => {
  const { type } = req.params;
  const table = validTables[type];
  if (!table) return res.status(400).json({ error: 'Invalid request type' });

  const data = req.body;
  const keys = Object.keys(data);
  const values = Object.values(data);
  const placeholders = keys.map(() => '?').join(', ');

  try {
    await db.run('BEGIN TRANSACTION');

    const result = await db.run(`
      INSERT INTO ${table} (${keys.join(', ')})
      VALUES (${placeholders})
    `, values);

    await db.run('INSERT INTO audit_logs (user_id, action, details, request_type, request_id) VALUES (?, ?, ?, ?, ?)', [
      data.user_id, 'CREATE_REQUEST', `Created ${type} request #${result.lastID}`, type, result.lastID
    ]);

    await db.run('COMMIT');
    res.status(201).json({ id: result.lastID });
  } catch (error) {
    await db.run('ROLLBACK');
    res.status(500).json({ error: error.message });
  }
});

// POST review action
app.post('/api/requests/:type/:id/review', async (req, res) => {
  const { type, id } = req.params;
  const table = validTables[type];
  const { reviewer_id, reviewer_role, action, comments } = req.body;

  try {
    const newStatus = action === 'Approve' ? 'Approved' : 'Rejected';
    
    await db.run('BEGIN TRANSACTION');
    await db.run(`UPDATE ${table} SET status = ? WHERE id = ?`, [newStatus, id]);
    await db.run(`
      INSERT INTO approvals (request_type, request_id, reviewer_id, reviewer_role, decision, comments)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [type, id, reviewer_id, reviewer_role, action, comments]);
    await db.run('INSERT INTO audit_logs (user_id, action, details, request_type, request_id) VALUES (?, ?, ?, ?, ?)', [
      reviewer_id, 'REVIEW_REQUEST', `${action}d ${type} request #${id}`, type, id
    ]);
    await db.run('COMMIT');

    res.json({ success: true, newStatus });
  } catch (error) {
    await db.run('ROLLBACK');
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/audit', async (req, res) => {
  try {
    const logs = await db.all(`
      SELECT a.*, u.name as user_name 
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY a.timestamp DESC
    `);
    
    // Enrich logs with request context
    for (let log of logs) {
      if (log.request_type && log.request_id && validTables[log.request_type]) {
        try {
          const table = validTables[log.request_type];
          const reqData = await db.get(`SELECT * FROM ${table} WHERE id = ?`, [log.request_id]);
          if (reqData) {
             log.emp_id = reqData.emp_id || 'N/A';
             log.risk_level = reqData.risk_level || 'N/A';
             log.app_system = reqData.application_name || reqData.application_needed || reqData.systems_accessed || reqData.destination_ip || 'N/A';
          }
        } catch(e) {}
      }
    }
    
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

connectDb().then(database => {
  db = database;
  app.listen(port, () => {
    console.log('Backend server running on http://localhost:' + port);
  });
}).catch(err => {
  console.error('Failed to connect to database', err);
});
