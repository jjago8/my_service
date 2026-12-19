// 로컬 SQLite 시드: 스키마 적용 + db/seed.json 적재. 재실행해도 결과가 같다(멱등).
// 사용: node db/scripts/seed-local.mjs [--db <경로>] [--seed <경로>]
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dbDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function seedLocal({
  dbPath = path.join(dbDir, 'local.sqlite'),
  seedPath = path.join(dbDir, 'seed.json'),
  schemaPath = path.join(dbDir, 'local-schema.sql'),
} = {}) {
  const seed = JSON.parse(readFileSync(seedPath, 'utf8'));
  const db = new DatabaseSync(dbPath);
  try {
    db.exec('DROP TABLE IF EXISTS body_part_relations;'); // 컬럼이 바뀐 옛 로컬 파일 대응(시드로 다시 채운다)
    db.exec(readFileSync(schemaPath, 'utf8'));
    db.exec('BEGIN');
    try {
      // 시드가 유일한 원본이므로 비우고 다시 채운다(id도 1부터 재시작).
      db.exec('DELETE FROM body_part_relations; DELETE FROM stretches; DELETE FROM body_parts;');
      db.exec("DELETE FROM sqlite_sequence WHERE name IN ('stretches','body_parts');");
      const insPart = db.prepare('INSERT INTO body_parts (name, sort_order) VALUES (?, ?)');
      const insStretch = db.prepare(
        `INSERT INTO stretches (body_part_id, name, description, steps, duration_label,
           cautions, image_url, image_alt, image_credit, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const idByName = new Map();
      for (const part of seed.body_parts) {
        const { lastInsertRowid } = insPart.run(part.name, part.sort_order);
        idByName.set(part.name, Number(lastInsertRowid));
        part.stretches.forEach((s, i) => {
          insStretch.run(
            Number(lastInsertRowid), s.name, s.description, JSON.stringify(s.steps),
            s.duration_label, s.cautions, s.image_url, s.image_alt, s.image_credit, i + 1
          );
        });
      }
      const insRel = db.prepare(
        'INSERT INTO body_part_relations (body_part_id, related_body_part_id, reason, image_url, image_alt, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
      );
      for (const part of seed.body_parts) {
        (part.related ?? []).forEach((r, i) => {
          const rid = idByName.get(r.name);
          if (!rid) throw new Error(`연관 부위를 찾을 수 없음: ${part.name} -> ${r.name}`);
          insRel.run(idByName.get(part.name), rid, r.reason, r.image_url ?? null, r.image_alt ?? null, i + 1);
        });
      }
      db.exec('COMMIT');
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  } finally {
    db.close();
  }
  return dbPath;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? path.resolve(process.argv[i + 1]) : undefined; };
  const out = seedLocal({ dbPath: arg('--db'), seedPath: arg('--seed') });
  console.log(`시드 적재 완료: ${out}`);
}
