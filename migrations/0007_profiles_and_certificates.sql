PRAGMA foreign_keys = ON;

CREATE TABLE user_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  pronouns TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  profession TEXT NOT NULL DEFAULT '',
  organization TEXT NOT NULL DEFAULT '',
  region TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  extra_info TEXT NOT NULL DEFAULT '',
  avatar_asset_id TEXT REFERENCES file_assets(id) ON DELETE SET NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_profiles_avatar ON user_profiles(avatar_asset_id);

CREATE TABLE course_certificates (
  course_slug TEXT PRIMARY KEY REFERENCES courses(slug) ON DELETE CASCADE,
  enabled INTEGER NOT NULL DEFAULT 1 CHECK (enabled IN (0,1)),
  display_name TEXT NOT NULL DEFAULT '',
  hours INTEGER NOT NULL DEFAULT 0,
  requirement TEXT NOT NULL DEFAULT 'course_complete' CHECK (requirement IN ('course_complete','course_approved')),
  signer_name TEXT NOT NULL DEFAULT '',
  signer_role TEXT NOT NULL DEFAULT '',
  folio_prefix TEXT NOT NULL DEFAULT 'SAP',
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

PRAGMA optimize;
