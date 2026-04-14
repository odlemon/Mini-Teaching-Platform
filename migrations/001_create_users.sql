CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK(role IN ('admin', 'user')),
  type          TEXT CHECK(type IN ('student', 'instructor')),
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
