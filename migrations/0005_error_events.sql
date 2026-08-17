CREATE TABLE IF NOT EXISTS error_events (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  source TEXT NOT NULL DEFAULT 'runtime',
  severity TEXT NOT NULL DEFAULT 'error',
  path TEXT NOT NULL,
  method TEXT NOT NULL DEFAULT 'GET',
  message TEXT NOT NULL,
  stack TEXT,
  context_json TEXT NOT NULL DEFAULT '{}',
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  user_agent TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_error_events_created_at
  ON error_events(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_error_events_resolved_at
  ON error_events(resolved_at, created_at DESC);
