PRAGMA foreign_keys = ON;

ALTER TABLE lessons ADD COLUMN journal_enabled INTEGER NOT NULL DEFAULT 1;

ALTER TABLE courses ADD COLUMN attendance_required INTEGER NOT NULL DEFAULT 0;
ALTER TABLE courses ADD COLUMN grade_scale_min REAL NOT NULL DEFAULT 1;
ALTER TABLE courses ADD COLUMN grade_scale_max REAL NOT NULL DEFAULT 7;
ALTER TABLE courses ADD COLUMN passing_grade REAL NOT NULL DEFAULT 4;

CREATE TABLE evaluation_configs (
  lesson_id TEXT PRIMARY KEY REFERENCES lessons(id) ON DELETE CASCADE,
  course_slug TEXT NOT NULL REFERENCES courses(slug) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'control' CHECK (kind IN ('pretest','control','posttest','final')),
  instructions TEXT NOT NULL DEFAULT '',
  passing_score REAL NOT NULL DEFAULT 70,
  max_attempts INTEGER NOT NULL DEFAULT 3,
  show_feedback INTEGER NOT NULL DEFAULT 1 CHECK (show_feedback IN (0,1)),
  randomize_questions INTEGER NOT NULL DEFAULT 0 CHECK (randomize_questions IN (0,1)),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_evaluation_configs_course ON evaluation_configs(course_slug,kind);

CREATE TABLE evaluation_questions (
  id TEXT PRIMARY KEY,
  lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  question_type TEXT NOT NULL DEFAULT 'single' CHECK (question_type IN ('single','multiple','boolean','text')),
  options_json TEXT NOT NULL DEFAULT '[]',
  correct_json TEXT NOT NULL DEFAULT '[]',
  feedback TEXT NOT NULL DEFAULT '',
  rubric TEXT NOT NULL DEFAULT '',
  points REAL NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_evaluation_questions_lesson ON evaluation_questions(lesson_id,sort_order);

CREATE TABLE evaluation_attempts (
  id TEXT PRIMARY KEY,
  enrollment_id TEXT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  attempt_number INTEGER NOT NULL,
  answers_json TEXT NOT NULL DEFAULT '{}',
  score REAL,
  grade REAL,
  passed INTEGER CHECK (passed IN (0,1)),
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted','pending_review','graded')),
  reviewer_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  reviewer_feedback TEXT NOT NULL DEFAULT '',
  started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  submitted_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  graded_at TEXT,
  UNIQUE(enrollment_id,lesson_id,attempt_number)
);

CREATE INDEX idx_evaluation_attempts_user ON evaluation_attempts(user_id,submitted_at DESC);
CREATE INDEX idx_evaluation_attempts_lesson ON evaluation_attempts(lesson_id,submitted_at DESC);

CREATE TABLE journal_entries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  enrollment_id TEXT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  course_slug TEXT NOT NULL REFERENCES courses(slug) ON DELETE CASCADE,
  lesson_id TEXT REFERENCES lessons(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  shared_with_staff INTEGER NOT NULL DEFAULT 1 CHECK (shared_with_staff IN (0,1)),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_journal_entries_user ON journal_entries(user_id,updated_at DESC);
CREATE INDEX idx_journal_entries_course ON journal_entries(course_slug,updated_at DESC);

CREATE TABLE course_sessions (
  id TEXT PRIMARY KEY,
  course_slug TEXT NOT NULL REFERENCES courses(slug) ON DELETE CASCADE,
  title TEXT NOT NULL,
  modality TEXT NOT NULL DEFAULT 'sincronica' CHECK (modality IN ('presencial','sincronica','acompanamiento')),
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  meeting_url TEXT NOT NULL DEFAULT '',
  recording_url TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  required INTEGER NOT NULL DEFAULT 1 CHECK (required IN (0,1)),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','completed','cancelled')),
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_course_sessions_course ON course_sessions(course_slug,starts_at);

CREATE TABLE session_attendance (
  session_id TEXT NOT NULL REFERENCES course_sessions(id) ON DELETE CASCADE,
  enrollment_id TEXT NOT NULL REFERENCES enrollments(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','present','absent','justified','partial')),
  minutes_attended INTEGER NOT NULL DEFAULT 0,
  notes TEXT NOT NULL DEFAULT '',
  recorded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  recorded_at TEXT,
  PRIMARY KEY(session_id,enrollment_id)
);

CREATE TABLE learning_events (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  course_slug TEXT REFERENCES courses(slug) ON DELETE SET NULL,
  lesson_id TEXT REFERENCES lessons(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL,
  data_json TEXT NOT NULL DEFAULT '{}',
  occurred_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_learning_events_user ON learning_events(user_id,occurred_at DESC);
CREATE INDEX idx_learning_events_course ON learning_events(course_slug,occurred_at DESC);

CREATE TABLE support_tickets (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  course_slug TEXT REFERENCES courses(slug) ON DELETE SET NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','resolved')),
  response TEXT NOT NULL DEFAULT '',
  assigned_to TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TEXT
);

CREATE INDEX idx_support_tickets_status ON support_tickets(status,created_at DESC);

CREATE TABLE certificate_issues (
  id TEXT PRIMARY KEY,
  enrollment_id TEXT NOT NULL UNIQUE REFERENCES enrollments(id) ON DELETE CASCADE,
  folio TEXT NOT NULL UNIQUE,
  verification_code TEXT NOT NULL UNIQUE,
  issued_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  revoked_at TEXT,
  revoked_reason TEXT NOT NULL DEFAULT ''
);

CREATE TABLE auth_rate_limits (
  rate_key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started INTEGER NOT NULL DEFAULT (unixepoch()),
  blocked_until INTEGER
);

CREATE INDEX idx_auth_rate_limits_blocked ON auth_rate_limits(blocked_until);

PRAGMA optimize;
