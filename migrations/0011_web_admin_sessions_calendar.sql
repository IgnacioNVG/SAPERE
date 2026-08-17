PRAGMA foreign_keys = ON;

-- El administrador web conserva acceso técnico completo. Las socias editoras
-- mantienen permisos académicos, pero no configuración, personas ni reportes.
INSERT OR IGNORE INTO users (
  id, email, name, password_hash, password_salt, password_iterations,
  role, status, must_set_password
) VALUES (
  'user-ignacio-navas-web-admin', 'navasgranizo.ignacio@gmail.com', 'Ignacio Navas Granizo',
  'PENDING_ACTIVATION', 'PENDING_ACTIVATION', 100000,
  'admin', 'active', 1
);

UPDATE users
SET name = 'Ignacio Navas Granizo', role = 'admin', status = 'active',
    must_set_password = CASE WHEN password_hash = 'PENDING_ACTIVATION' THEN 1 ELSE must_set_password END,
    updated_at = CURRENT_TIMESTAMP
WHERE lower(email) = 'navasgranizo.ignacio@gmail.com';

UPDATE users
SET role = 'content_editor', status = 'active', updated_at = CURRENT_TIMESTAMP
WHERE lower(email) IN ('granizoyamileth@gmail.com', 'davargasg@gmail.com');

-- Las sesiones válidas actuales reciben la nueva ventana inicial. El servidor
-- continuará renovándolas de forma deslizante hasta 30 días desde la actividad.
UPDATE sessions
SET expires_at = datetime('now', '+30 days')
WHERE unixepoch(expires_at) > unixepoch();

CREATE TABLE calendar_groups (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived')),
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_calendar_groups_status ON calendar_groups(status,name);

CREATE TABLE calendar_group_members (
  group_id TEXT NOT NULL REFERENCES calendar_groups(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  added_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  added_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(group_id,user_id)
);

CREATE INDEX idx_calendar_group_members_user ON calendar_group_members(user_id,group_id);

CREATE TABLE calendar_events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'meeting' CHECK (kind IN ('meeting','activity','deadline','reminder','milestone')),
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  all_day INTEGER NOT NULL DEFAULT 0 CHECK (all_day IN (0,1)),
  timezone TEXT NOT NULL DEFAULT 'America/Santiago',
  location TEXT NOT NULL DEFAULT '',
  meeting_url TEXT NOT NULL DEFAULT '',
  context_course_slug TEXT REFERENCES courses(slug) ON DELETE SET NULL,
  color TEXT NOT NULL DEFAULT 'sage' CHECK (color IN ('sage','purple','terracotta','ink')),
  rsvp_enabled INTEGER NOT NULL DEFAULT 0 CHECK (rsvp_enabled IN (0,1)),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','completed','cancelled')),
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (unixepoch(ends_at) >= unixepoch(starts_at))
);

CREATE INDEX idx_calendar_events_dates ON calendar_events(status,starts_at,ends_at);
CREATE INDEX idx_calendar_events_creator ON calendar_events(created_by,starts_at);
CREATE INDEX idx_calendar_events_course ON calendar_events(context_course_slug,starts_at);

CREATE TABLE calendar_event_targets (
  event_id TEXT NOT NULL REFERENCES calendar_events(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('all','user','course','role','group')),
  target_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(event_id,target_type,target_id)
);

CREATE INDEX idx_calendar_event_targets_lookup ON calendar_event_targets(target_type,target_id,event_id);

CREATE TABLE calendar_event_responses (
  event_id TEXT NOT NULL REFERENCES calendar_events(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  response TEXT NOT NULL CHECK (response IN ('accepted','tentative','declined')),
  responded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(event_id,user_id)
);

CREATE INDEX idx_calendar_event_responses_user ON calendar_event_responses(user_id,response);

INSERT INTO audit_log(id,actor_id,action,entity_type,entity_id,data_json) VALUES
  ('migration-0011-ignacio-admin',NULL,'create_web_admin','user','user-ignacio-navas-web-admin',json_object('email','navasgranizo.ignacio@gmail.com')),
  ('migration-0011-editor-permissions',NULL,'restrict_content_editors','authorization','content_editor',json_object('emails',json_array('granizoyamileth@gmail.com','davargasg@gmail.com'))),
  ('migration-0011-calendar',NULL,'create_calendar','system','calendar','{}');

PRAGMA optimize;
