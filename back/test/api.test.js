import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { seedLocal } from '../../db/scripts/seed-local.mjs';
import { createSqliteData } from '../src/data/sqlite.js';
import { createApp } from '../src/app.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const seed = JSON.parse(fs.readFileSync(path.join(root, 'db/seed.json'), 'utf8'));
const PART_COUNT = seed.body_parts.length;
const FIRST_PART_STRETCHES = seed.body_parts[0].stretches.length;
let tmp, data, server, base;

before(async () => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mq-api-'));
  const dbPath = path.join(tmp, 'test.sqlite');
  seedLocal({
    dbPath,
    seedPath: path.join(root, 'db/seed.json'),
    schemaPath: path.join(root, 'db/local-schema.sql'),
  });
  data = createSqliteData(dbPath);
  const app = createApp({ data, corsOrigins: ['http://localhost:5173'] });
  await new Promise((r) => { server = app.listen(0, '127.0.0.1', r); });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((r) => server.close(r));
  await data.close();
  fs.rmSync(tmp, { recursive: true, force: true });
});

const get = (p) => fetch(base + p);

test('GET /health', async () => {
  const r = await get('/health');
  assert.equal(r.status, 200);
  assert.deepEqual(await r.json(), { ok: true });
});

test('GET /api/body-parts: [{id,name}] 시드 부위 수, 정렬', async () => {
  const r = await get('/api/body-parts');
  assert.equal(r.status, 200);
  const list = await r.json();
  assert.equal(list.length, PART_COUNT);
  assert.deepEqual(Object.keys(list[0]).sort(), ['id', 'name']);
  assert.equal(list[0].id, 1);
});

test('GET /api/body-parts/:id/stretches: 요약 필드만', async () => {
  const r = await get('/api/body-parts/1/stretches');
  assert.equal(r.status, 200);
  const list = await r.json();
  assert.equal(list.length, FIRST_PART_STRETCHES);
  assert.deepEqual(Object.keys(list[0]).sort(),
    ['duration_label', 'id', 'image_alt', 'image_url', 'name']);
});

test('GET /api/body-parts/:id/related: {id,name,reason}, 시드와 일치, 자기 자신 없음', async () => {
  const names = seed.body_parts.map((b) => b.name);
  for (const [i, bp] of seed.body_parts.entries()) {
    const r = await get(`/api/body-parts/${i + 1}/related`);
    assert.equal(r.status, 200);
    const list = await r.json();
    assert.deepEqual(list.map((x) => x.name), (bp.related ?? []).map((x) => x.name), bp.name);
    for (const x of list) {
      assert.deepEqual(Object.keys(x).sort(), ['id', 'image_alt', 'image_url', 'name', 'reason']);
      assert.match(x.image_url, /^\/images\/related\/[\w-]+\.svg$/);
      assert.ok(fs.existsSync(path.join(root, 'front/public', x.image_url)), x.image_url);
      assert.ok(x.image_alt.length > 0);
      assert.ok(x.reason.length > 0);
      assert.equal(names[x.id - 1], x.name);
      assert.notEqual(x.id, i + 1);
    }
  }
});

test('시드의 연관 부위: 이름이 실제 부위이고 중복·자기참조 없음', () => {
  const names = new Set(seed.body_parts.map((b) => b.name));
  for (const bp of seed.body_parts) {
    const seen = new Set();
    for (const r of bp.related ?? []) {
      assert.ok(names.has(r.name), `${bp.name} -> ${r.name}`);
      assert.notEqual(r.name, bp.name);
      assert.ok(!seen.has(r.name), `중복 ${bp.name} -> ${r.name}`);
      assert.ok(typeof r.reason === 'string' && r.reason.trim().length > 0);
      assert.ok(typeof r.image_alt === 'string' && r.image_alt.trim().length > 0, `${bp.name} -> ${r.name}: image_alt`);
      assert.ok(fs.existsSync(path.join(root, 'front/public', r.image_url)), `${bp.name} -> ${r.name}: ${r.image_url}`);
      seen.add(r.name);
    }
  }
});

test('GET /api/stretches/:id: 전체 필드, steps는 배열', async () => {
  const r = await get('/api/stretches/1');
  assert.equal(r.status, 200);
  const s = await r.json();
  assert.deepEqual(Object.keys(s).sort(), [
    'body_part_id', 'cautions', 'description', 'duration_label', 'id', 'image_alt',
    'image_credit', 'image_url', 'name', 'sort_order', 'steps']);
  assert.ok(Array.isArray(s.steps) && s.steps.length > 0);
  assert.ok(s.steps.every((x) => typeof x === 'string'));
});

test('잘못된 id → 400', async () => {
  for (const p of ['abc', '1.5', '-1', '0', '1e3', '%20']) {
    assert.equal((await get(`/api/stretches/${p}`)).status, 400, p);
    assert.equal((await get(`/api/body-parts/${p}/stretches`)).status, 400, p);
    assert.equal((await get(`/api/body-parts/${p}/related`)).status, 400, p);
  }
});

test('없는 id → 404, 오류 형식 {error}', async () => {
  for (const p of ['/api/stretches/9999', '/api/body-parts/9999/stretches', '/api/body-parts/9999/related', '/nope']) {
    const r = await get(p);
    assert.equal(r.status, 404, p);
    const b = await r.json();
    assert.deepEqual(Object.keys(b), ['error']);
  }
});

test('SQL 인젝션 시도 id는 400', async () => {
  const r = await get(`/api/stretches/${encodeURIComponent("1 OR 1=1")}`);
  assert.equal(r.status, 400);
});

test('보안 헤더(helmet) 존재, x-powered-by 없음', async () => {
  const r = await get('/health');
  assert.ok(r.headers.get('x-content-type-options'));
  assert.equal(r.headers.get('x-powered-by'), null);
});

test('CORS: 허용 origin만 반영', async () => {
  const ok = await fetch(base + '/health', { headers: { Origin: 'http://localhost:5173' } });
  assert.equal(ok.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  const bad = await fetch(base + '/health', { headers: { Origin: 'http://evil.example' } });
  assert.equal(bad.headers.get('access-control-allow-origin'), null);
});

test('데이터 계층 오류 → 500 일반 문구(내부 정보 없음)', async () => {
  const broken = { ...data, listBodyParts: async () => { throw new Error('SECRET internal path C:\\x'); } };
  const app = createApp({ data: broken, corsOrigins: [] });
  const s = await new Promise((r) => { const x = app.listen(0, '127.0.0.1', () => r(x)); });
  const origErr = console.error; console.error = () => {};
  try {
    const r = await fetch(`http://127.0.0.1:${s.address().port}/api/body-parts`);
    assert.equal(r.status, 500);
    const text = await r.text();
    assert.ok(!text.includes('SECRET'));
  } finally {
    console.error = origErr;
    await new Promise((r) => s.close(r));
  }
});
