const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('../database/cams.sqlite');

db.serialize(() => {
  const tables = ['access_exception_requests','firewall_requests','newhire_requests','vendor_requests','emergency_requests'];
  
  tables.forEach(t => {
    db.run(`ALTER TABLE ${t} ADD COLUMN risk_level TEXT`, (err) => {
      if (err) {
        console.log(`Column might already exist in ${t}:`, err.message);
      } else {
        console.log(`Added risk_level to ${t}`);
      }
    });
  });
});
