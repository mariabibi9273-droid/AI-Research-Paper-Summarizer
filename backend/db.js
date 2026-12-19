const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const dbPath = path.resolve(__dirname, process.env.DB_PATH || './data/app.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const schema = fs.readFileSync(path.join(__dirname, 'db', 'schema.sql'), 'utf8');
db.exec(schema);

// Lightweight migrations for databases created before these columns existed.
const paperColumns = db.prepare('PRAGMA table_info(papers)').all().map((col) => col.name);
if (!paperColumns.includes('summary_updated_at')) {
  db.exec('ALTER TABLE papers ADD COLUMN summary_updated_at TEXT');
  db.exec(
    "UPDATE papers SET summary_updated_at = created_at WHERE summary IS NOT NULL AND summary_updated_at IS NULL"
  );
}
if (!paperColumns.includes('doi')) {
  db.exec('ALTER TABLE papers ADD COLUMN doi TEXT');
}

module.exports = db;
