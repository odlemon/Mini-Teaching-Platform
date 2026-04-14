CREATE TABLE IF NOT EXISTS courses (
  id            TEXT PRIMARY KEY,
  instructor_id TEXT NOT NULL REFERENCES users(id),
  title         TEXT NOT NULL,
  description   TEXT NOT NULL,
  price         REAL NOT NULL DEFAULT 0,
  status        TEXT NOT NULL DEFAULT 'draft'
                CHECK(status IN ('draft', 'published')),
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);
