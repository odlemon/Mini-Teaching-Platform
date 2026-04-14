CREATE TABLE IF NOT EXISTS payout_requests (
  id            TEXT PRIMARY KEY,
  instructor_id TEXT NOT NULL REFERENCES users(id),
  amount        REAL NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending'
                CHECK(status IN ('pending', 'approved', 'rejected')),
  session_ids   TEXT NOT NULL,
  requested_at  TEXT NOT NULL DEFAULT (datetime('now')),
  resolved_at   TEXT
);
