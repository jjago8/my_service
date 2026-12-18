// 시드 검증: node db/scripts/verify-local.mjs [--db <경로>]
// 부위 6~10개, 부위당 스트레칭 3개 이상, 필수 필드 비어있지 않음, steps는 JSON 배열, 이미지 경로 형식 확인.
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const dbDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const i = process.argv.indexOf('--db');
const dbPath = i > 0 ? path.resolve(process.argv[i + 1]) : path.join(dbDir, 'local.sqlite');

const db = new DatabaseSync(dbPath, { readOnly: true });
const errors = [];
const nonEmpty = (v) => typeof v === 'string' && v.trim().length > 0;

const parts = db.prepare('SELECT * FROM body_parts ORDER BY sort_order').all();
const stretches = db.prepare('SELECT * FROM stretches ORDER BY body_part_id, sort_order').all();

if (parts.length < 6 || parts.length > 10) errors.push(`부위 수 ${parts.length} (6~10 기대)`);
for (const p of parts) {
  if (!nonEmpty(p.name)) errors.push(`부위 ${p.id}: name 비어있음`);
  const n = stretches.filter((s) => s.body_part_id === p.id).length;
  if (n < 3) errors.push(`부위 '${p.name}': 스트레칭 ${n}개 (3개 이상 기대)`);
}
const names = new Set();
for (const s of stretches) {
  const tag = `스트레칭 ${s.id}(${s.name})`;
  for (const f of ['name', 'description', 'duration_label', 'cautions', 'image_url', 'image_alt', 'image_credit']) {
    if (!nonEmpty(s[f])) errors.push(`${tag}: ${f} 비어있음`);
  }
  let steps;
  try { steps = JSON.parse(s.steps); } catch { steps = null; }
  if (!Array.isArray(steps) || steps.length === 0 || !steps.every(nonEmpty)) errors.push(`${tag}: steps가 비어있지 않은 문자열 배열이 아님`);
  if (nonEmpty(s.image_url) && !/^\/images\/[\w.-]+$/.test(s.image_url)) errors.push(`${tag}: image_url 형식 오류 (${s.image_url})`);
  if (names.has(s.image_url)) errors.push(`${tag}: image_url 중복`);
  names.add(s.image_url);
}
db.close();

console.log(`부위 ${parts.length}개, 스트레칭 ${stretches.length}개`);
if (errors.length) {
  console.error('검증 실패:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log('검증 통과');
