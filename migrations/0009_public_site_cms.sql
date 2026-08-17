PRAGMA foreign_keys = ON;

CREATE TABLE public_pages (
  id TEXT PRIMARY KEY,
  content_json TEXT NOT NULL DEFAULT '{}',
  updated_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE public_team_members (
  slug TEXT PRIMARY KEY,
  user_id TEXT UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  display_name TEXT NOT NULL,
  role_title TEXT NOT NULL DEFAULT '',
  short_bio TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  public_email TEXT NOT NULL DEFAULT '',
  linkedin_url TEXT NOT NULL DEFAULT '',
  website_url TEXT NOT NULL DEFAULT '',
  specialties_json TEXT NOT NULL DEFAULT '[]',
  avatar_asset_id TEXT REFERENCES file_assets(id) ON DELETE SET NULL,
  published INTEGER NOT NULL DEFAULT 1 CHECK (published IN (0,1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_public_team_published ON public_team_members(published,sort_order);

INSERT INTO public_team_members(slug,user_id,display_name,role_title,short_bio,bio,sort_order)
SELECT 'yamileth-granizo',id,'Yamileth Granizo','Equipo SAPERE',
       'Consultoría, formación y acompañamiento para equipos de salud.',
       'Integra el equipo de SAPERE y participa en el diseño de proyectos que articulan salud, aprendizaje y acción.',0
FROM users WHERE lower(email)='granizoyamileth@gmail.com'
ON CONFLICT(slug) DO UPDATE SET user_id=excluded.user_id;

INSERT INTO public_team_members(slug,user_id,display_name,role_title,short_bio,bio,sort_order)
SELECT 'daniela-vargas',id,'Daniela Vargas','Equipo SAPERE',
       'Consultoría, formación y acompañamiento para equipos de salud.',
       'Integra el equipo de SAPERE y participa en el diseño de proyectos que articulan salud, aprendizaje y acción.',1
FROM users WHERE lower(email)='davargasg@gmail.com'
ON CONFLICT(slug) DO UPDATE SET user_id=excluded.user_id;

PRAGMA optimize;
