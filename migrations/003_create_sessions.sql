CREATE TABLE IF NOT EXISTS sessions (
  id                TEXT PRIMARY KEY,
  course_id         TEXT NOT NULL REFERENCES courses(id),
  instructor_id     TEXT NOT NULL REFERENCES users(id),
  scheduled_at      TEXT NOT NULL,
  duration_mins     INTEGER NOT NULL DEFAULT 60,
  status            TEXT NOT NULL DEFAULT 'scheduled'
                    CHECK(status IN ('scheduled', 'completed', 'paid')),
  payout_request_id TEXT REFERENCES payout_requests(id),
  created_at        TEXT NOT NULL DEFAULT (datetime('now'))
);
