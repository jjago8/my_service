// 계약 테스트: 같은 시드에서 sqlite 구현과 supabase 구현의 응답이 같아야 한다.
// 실행: npm run test:contract (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY 필요, 없으면 건너뜀)
// 전제: Supabase에 `node --env-file=.env ../db/scripts/seed-supabase.mjs` 로 같은 시드가 적재돼 있어야 한다.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { seedLocal } from '../../db/scripts/seed-local.mjs';
import { createSqliteData } from '../src/data/sqlite.js';
import { createSupabaseData } from '../src/data/supabase.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const skip = !url || !key ? 'SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY 없음 — 건너뜀' : false;
let tmp, sqlite, sb;

before(() => {
  if (skip) return;
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mq-contract-'));
  const dbPath = path.join(tmp, 'c.sqlite');
  seedLocal({ dbPath, seedPath: path.join(root, 'db/seed.json'), schemaPath: path.join(root, 'db/local-schema.sql') });
  sqlite = createSqliteData(dbPath);
  sb = createSupabaseData({ supabaseUrl: url, supabaseServiceRoleKey: key });
});
after(async () => {
  if (skip) return;
  await sqlite.close();
  fs.rmSync(tmp, { recursive: true, force: true });
});

test('부위 목록이 같다', { skip }, async () => {
  assert.deepEqual(await sb.listBodyParts(), await sqlite.listBodyParts());
});

test('모든 부위의 스트레칭 목록이 같다 (없는 부위는 null)', { skip }, async () => {
  const parts = await sqlite.listBodyParts();
  for (const p of parts) {
    assert.deepEqual(await sb.listStretchesByBodyPart(p.id), await sqlite.listStretchesByBodyPart(p.id), `part ${p.id}`);
  }
  assert.equal(await sb.listStretchesByBodyPart(9999), null);
  assert.equal(await sqlite.listStretchesByBodyPart(9999), null);
});

test('모든 스트레칭 상세가 같다 (steps는 배열, 없는 id는 null)', { skip }, async () => {
  const parts = await sqlite.listBodyParts();
  let n = 0;
  for (const p of parts) {
    for (const s of await sqlite.listStretchesByBodyPart(p.id)) {
      const a = await sb.getStretch(s.id);
      assert.ok(Array.isArray(a.steps));
      assert.deepEqual(a, await sqlite.getStretch(s.id), `stretch ${s.id}`);
      n++;
    }
  }
  assert.ok(n > 0);
  assert.equal(await sb.getStretch(99999), null);
});

test('연관 부위가 같다 (없는 부위는 null)', { skip }, async () => {
  const parts = await sqlite.listBodyParts();
  for (const p of parts) {
    assert.deepEqual(await sb.listRelatedBodyParts(p.id), await sqlite.listRelatedBodyParts(p.id), `part ${p.id}`);
  }
  assert.equal(await sb.listRelatedBodyParts(9999), null);
  assert.equal(await sqlite.listRelatedBodyParts(9999), null);
});
