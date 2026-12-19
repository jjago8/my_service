-- 로컬(SQLite) 스키마. 운영 Postgres 스키마(db/supabase/migrations)와 같은 컬럼을 쓴다.
-- 차이: steps는 JSON 문자열 TEXT, id는 AUTOINCREMENT, RLS 없음.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS body_parts (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL UNIQUE,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS stretches (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  body_part_id   INTEGER NOT NULL REFERENCES body_parts(id) ON DELETE CASCADE,
  name           TEXT NOT NULL,
  description    TEXT NOT NULL,
  steps          TEXT NOT NULL,   -- JSON 배열 문자열
  duration_label TEXT NOT NULL,
  cautions       TEXT,
  image_url      TEXT,
  image_alt      TEXT,
  image_credit   TEXT,
  sort_order     INTEGER NOT NULL DEFAULT 0,
  UNIQUE (body_part_id, name)
);
CREATE INDEX IF NOT EXISTS idx_stretches_part_order ON stretches (body_part_id, sort_order);

-- 연관 부위 (F9)
CREATE TABLE IF NOT EXISTS body_part_relations (
  body_part_id         INTEGER NOT NULL REFERENCES body_parts(id) ON DELETE CASCADE,
  related_body_part_id INTEGER NOT NULL REFERENCES body_parts(id) ON DELETE CASCADE,
  reason               TEXT NOT NULL,
  image_url            TEXT,
  image_alt            TEXT,
  sort_order           INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (body_part_id, related_body_part_id),
  CHECK (body_part_id <> related_body_part_id)
);
