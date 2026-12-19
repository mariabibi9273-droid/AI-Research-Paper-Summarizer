CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT    NOT NULL,
  email         TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT    NOT NULL,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS papers (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       TEXT    NOT NULL,
  authors     TEXT,
  year        TEXT,
  venue       TEXT,
  doi         TEXT,
  file_path   TEXT,
  text        TEXT,
  summary     TEXT,
  summary_updated_at TEXT,
  is_favorite INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_papers_user ON papers(user_id);
CREATE INDEX IF NOT EXISTS idx_papers_user_created ON papers(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_papers_user_favorite ON papers(user_id, is_favorite);

CREATE TABLE IF NOT EXISTS user_preferences (
  user_id              INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  email_notifications  INTEGER NOT NULL DEFAULT 1,
  weekly_digest        INTEGER NOT NULL DEFAULT 1,
  citation_alerts      INTEGER NOT NULL DEFAULT 0,
  auto_save_summaries  INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS gap_analyses (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  paper_id_1  INTEGER,
  paper_id_2  INTEGER,
  score       INTEGER,
  provider    TEXT,
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_gap_analyses_user_created ON gap_analyses(user_id, created_at);

CREATE TABLE IF NOT EXISTS contact_messages (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name        TEXT    NOT NULL,
  email       TEXT    NOT NULL,
  subject     TEXT    NOT NULL,
  message     TEXT    NOT NULL,
  status      TEXT    NOT NULL DEFAULT 'open',
  created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_user_created ON contact_messages(user_id, created_at);
