const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const db = require('../db');

const tables = db
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
  .all()
  .map((row) => row.name);

console.log('DB file  :', db.name);
console.log('Tables   :', tables.join(', ') || '(none)');
console.log('Journal  :', db.pragma('journal_mode', { simple: true }));
console.log('FK on    :', db.pragma('foreign_keys', { simple: true }));

for (const table of tables) {
  const { count } = db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get();
  console.log(`Rows ${table.padEnd(8)}: ${count}`);
}
