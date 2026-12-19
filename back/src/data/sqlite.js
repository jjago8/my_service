import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';

/**
 * node:sqlite 구현. 파라미터 바인딩만 사용한다(문자열 결합 금지). 읽기 전용으로 연다.
 * @param {string} dbPath
 * @returns {import('./types.js').DataLayer}
 */
export function createSqliteData(dbPath) {
  if (!fs.existsSync(dbPath)) {
    throw new Error(
      `SQLite 파일이 없습니다: ${dbPath} (node db/scripts/seed-local.mjs 로 생성)`,
    );
  }
  const db = new DatabaseSync(dbPath, { readOnly: true });

  const qParts = db.prepare('SELECT id, name FROM body_parts ORDER BY sort_order, id');
  const qPartExists = db.prepare('SELECT 1 AS ok FROM body_parts WHERE id = ?');
  const qList = db.prepare(
    `SELECT id, name, image_url, image_alt, duration_label
       FROM stretches WHERE body_part_id = ? ORDER BY sort_order, id`,
  );
  const qOne = db.prepare(
    `SELECT id, body_part_id, name, description, steps, duration_label, cautions,
            image_url, image_alt, image_credit, sort_order
       FROM stretches WHERE id = ?`,
  );
  const qRelated = db.prepare(
    `SELECT b.id AS id, b.name AS name, r.reason AS reason, r.image_url AS image_url, r.image_alt AS image_alt
       FROM body_part_relations r JOIN body_parts b ON b.id = r.related_body_part_id
      WHERE r.body_part_id = ? ORDER BY r.sort_order, b.id`,
  );
  const plain = (row) => ({ ...row }); // node:sqlite의 null-prototype 객체를 일반 객체로

  return {
    async listBodyParts() {
      return qParts.all().map(plain);
    },
    async listStretchesByBodyPart(bodyPartId) {
      if (!qPartExists.get(bodyPartId)) return null;
      return qList.all(bodyPartId).map(plain);
    },
    async getStretch(id) {
      const row = qOne.get(id);
      if (!row) return null;
      return { ...row, steps: JSON.parse(row.steps) };
    },
    async listRelatedBodyParts(bodyPartId) {
      if (!qPartExists.get(bodyPartId)) return null;
      return qRelated.all(bodyPartId).map(plain);
    },
    async close() {
      db.close();
    },
  };
}
