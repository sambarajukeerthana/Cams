const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('../database/cams.sqlite');

db.serialize(() => {
  db.run(`ALTER TABLE audit_logs ADD COLUMN request_type TEXT`, (err) => {
    if(err) console.log(err.message);
    else console.log('Added request_type');
  });
  db.run(`ALTER TABLE audit_logs ADD COLUMN request_id INTEGER`, (err) => {
    if(err) console.log(err.message);
    else console.log('Added request_id');
  });
});
