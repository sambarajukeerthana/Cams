const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('../database/cams.sqlite');

db.serialize(() => {
  const tables = ['firewall_requests','newhire_requests','vendor_requests','emergency_requests'];
  
  tables.forEach(t => {
    db.run(`ALTER TABLE ${t} ADD COLUMN from_date TEXT`, (err) => {
      if (err) {
        console.log(`Column might already exist in ${t}:`, err.message);
      } else {
        console.log(`Added from_date to ${t}`);
      }
    });
  });
});
