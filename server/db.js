const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const path = require('path');
const fs = require('fs');

async function connectDb() {
  const dbPath = path.join(__dirname, '../database/cams.sqlite');
  
  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  await db.exec('PRAGMA foreign_keys = ON;');

  // Create Universal Tables
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      department TEXT,
      manager_id INTEGER
    );

    CREATE TABLE IF NOT EXISTS employees (
      emp_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      department TEXT NOT NULL,
      manager_name TEXT NOT NULL,
      title TEXT
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      log_id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      action TEXT,
      details TEXT,
      ip_address TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS approvals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      request_type TEXT NOT NULL,
      request_id INTEGER NOT NULL,
      reviewer_id INTEGER,
      reviewer_role TEXT,
      decision TEXT,
      comments TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(reviewer_id) REFERENCES users(id)
    );
  `);

  // Create Request Tables
  await db.exec(`
    CREATE TABLE IF NOT EXISTS access_exception_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      emp_id TEXT,
      application_name TEXT,
      access_requested TEXT,
      business_justification TEXT,
      from_date TEXT,
      expiry_date TEXT,
      risk_level TEXT,
      status TEXT DEFAULT 'Pending Approval',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(emp_id) REFERENCES employees(emp_id)
    );

    CREATE TABLE IF NOT EXISTS firewall_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      emp_id TEXT,
      source_ip TEXT,
      destination_ip TEXT,
      port TEXT,
      protocol TEXT,
      business_justification TEXT,
      risk_level TEXT,
      from_date TEXT,
      status TEXT DEFAULT 'Pending Approval',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(emp_id) REFERENCES employees(emp_id)
    );

    CREATE TABLE IF NOT EXISTS newhire_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      emp_id TEXT,
      application_needed TEXT,
      access_entitlement TEXT,
      access_type TEXT,
      expiry_date TEXT,
      business_justification TEXT,
      other_justification TEXT,
      risk_level TEXT,
      from_date TEXT,
      status TEXT DEFAULT 'Pending Approval',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(emp_id) REFERENCES employees(emp_id)
    );

    CREATE TABLE IF NOT EXISTS vendor_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      vendor_company TEXT,
      vendor_contact TEXT,
      access_duration TEXT,
      systems_accessed TEXT,
      business_justification TEXT,
      risk_level TEXT,
      from_date TEXT,
      status TEXT DEFAULT 'Pending Approval',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS emergency_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      application_name TEXT,
      incident_ticket TEXT,
      system_impacted TEXT,
      duration TEXT,
      business_justification TEXT,
      risk_level TEXT,
      from_date TEXT,
      status TEXT DEFAULT 'Pending Approval',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );
  `);

  // Seed Mock Employees
  const empCount = await db.get('SELECT COUNT(*) as count FROM employees');
  if (empCount.count === 0) {
    await db.exec(`
      INSERT INTO employees (emp_id, name, department, manager_name, title) VALUES 
      ('EMP001', 'John Doe', 'Engineering', 'Sarah Connor', 'Software Engineer'),
      ('EMP002', 'Jane Smith', 'Human Resources', 'Michael Scott', 'HR Specialist'),
      ('EMP003', 'Robert Baratheon', 'Sales', 'Ned Stark', 'Sales Director'),
      ('EMP004', 'Tony Stark', 'R&D', 'Nick Fury', 'Lead Scientist');
    `);
  }

  // Seed Mock Users (Approver / User / Admin)
  const count = await db.get('SELECT COUNT(*) as count FROM users');
  if (count.count === 0) {
    await db.exec(`
      INSERT INTO users (name, email, password, role, department, manager_id) VALUES 
      ('Approval Team', 'approver@cams.com', 'password123', 'Approval Team', 'GRC', NULL),
      ('Standard User', 'user@cams.com', 'password123', 'User', 'Engineering', 1),
      ('System Admin', 'admin@cams.com', 'password123', 'Admin', 'IT', NULL);
    `);
  }

  return db;
}

module.exports = { connectDb };
