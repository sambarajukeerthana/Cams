const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('../database/cams.sqlite');

db.serialize(() => {
  db.all('SELECT log_id, details FROM audit_logs WHERE request_type IS NULL OR request_id IS NULL', (err, rows) => {
    if (err) {
      console.error(err.message);
      return;
    }
    
    let updatedCount = 0;
    
    rows.forEach(row => {
      const details = row.details;
      // Extract type and id. Examples: "Created firewall request #1", "Approved access request #3"
      const match = details.match(/([a-z]+) request #(\d+)/i);
      
      if (match) {
        const type = match[1].toLowerCase();
        const id = parseInt(match[2], 10);
        
        db.run('UPDATE audit_logs SET request_type = ?, request_id = ? WHERE log_id = ?', [type, id, row.log_id], (updateErr) => {
          if (updateErr) console.error("Error updating log_id " + row.log_id, updateErr.message);
          else {
            updatedCount++;
            console.log(`Updated log_id ${row.log_id}: type=${type}, id=${id}`);
          }
        });
      }
    });
    
    // Using a timeout because sqlite3 operations are asynchronous and don't return Promises
    setTimeout(() => {
      console.log(`Backfill complete. Attempted to update ${rows.length} rows.`);
    }, 2000);
  });
});
