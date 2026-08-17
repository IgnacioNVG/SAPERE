ALTER TABLE users ADD COLUMN must_set_password INTEGER NOT NULL DEFAULT 0 CHECK (must_set_password IN (0, 1));

CREATE TABLE password_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL CHECK (purpose IN ('activation', 'reset')),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX idx_password_tokens_lookup
  ON password_tokens(token_hash, purpose, expires_at);

CREATE INDEX idx_password_tokens_user
  ON password_tokens(user_id, purpose, created_at DESC);

INSERT OR IGNORE INTO users (
  id, email, name, password_hash, password_salt, password_iterations,
  role, status, must_set_password
) VALUES (
  'user-davargasg-content', 'davargasg@gmail.com', 'Da Vargas G.',
  'PENDING_ACTIVATION', 'PENDING_ACTIVATION', 100000,
  'content_editor', 'active', 1
);

UPDATE users
SET role = 'content_editor', status = 'active', updated_at = CURRENT_TIMESTAMP
WHERE email = 'davargasg@gmail.com';
