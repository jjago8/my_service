import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { generateKeyPair, exportJWK, SignJWT, createLocalJWKSet } from 'jose';
import { seedLocal } from '../../db/scripts/seed-local.mjs';
import { createSqliteData } from '../src/data/sqlite.js';
import { createApp } from '../src/app.js';
import { createDevAuth } from '../src/auth/dev.js';
import { createJwtAuth } from '../src/auth/jwt.js';
import { loadConfig } from '../src/config.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const backDir = path.join(root, 'back');
const ISS = 'https://test.supabase.example/auth/v1';
const AUD = 'authenticated';

let tmp, data;
const servers = [];

async function listen(auth) {
  const app = createApp({ data, auth, corsOrigins: ['http://localhost:5173'] });
  const s = await new Promise((r) => { const x = app.listen(0, '127.0.0.1', () => r(x)); });
  servers.push(s);
  return `http://127.0.0.1:${s.address().port}`;
}
const call = (base, p, token) =>
  fetch(base + p, { headers: token === undefined ? {} : { Authorization: token } });

before(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mq-auth-'));
  const dbPath = path.join(tmp, 'test.sqlite');
  seedLocal({ dbPath, seedPath: path.join(root, 'db/seed.json'), schemaPath: path.join(root, 'db/local-schema.sql') });
  data = createSqliteData(dbPath);
});
after(async () => {
  for (const s of servers) await new Promise((r) => s.close(r));
  await data.close();
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe('AUTH_MODE=dev', () => {
  let base;
  before(async () => { base = await listen(createDevAuth()); });
  const paths = ['/api/body-parts', '/api/body-parts/1/stretches', '/api/body-parts/1/related', '/api/stretches/1', '/api/unknown'];

  test('토큰 없음 → 401 {error}', async () => {
    for (const p of paths) {
      const r = await call(base, p);
      assert.equal(r.status, 401, p);
      assert.deepEqual(Object.keys(await r.json()), ['error']);
    }
  });
  test('틀린 토큰·형식 → 401', async () => {
    for (const t of ['Bearer wrong', 'dev-token', 'Basic dev-token', 'Bearer ', 'Bearer dev-token extra', 'Bearer DEV-TOKEN']) {
      assert.equal((await call(base, '/api/body-parts', t)).status, 401, t);
    }
  });
  test('Bearer dev-token → 200', async () => {
    for (const p of paths.slice(0, 3)) assert.equal((await call(base, p, 'Bearer dev-token')).status, 200, p);
  });
  test('/health는 인증 불필요', async () => {
    assert.equal((await call(base, '/health')).status, 200);
  });
  test('CORS preflight는 인증 없이 통과', async () => {
    const r = await fetch(base + '/api/body-parts', {
      method: 'OPTIONS',
      headers: { Origin: 'http://localhost:5173', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization' },
    });
    assert.equal(r.status, 204);
  });
});

describe('AUTH_MODE=supabase (임의 키쌍 + 로컬 JWKS)', () => {
  let base, priv, otherPriv;
  const sign = (key, { iss = ISS, aud = AUD, exp = '5m', sub = 'user-1', alg = 'ES256', kid = 'k1' } = {}) =>
    new SignJWT({ email: 'a@example.com' })
      .setProtectedHeader({ alg, kid })
      .setSubject(sub).setIssuer(iss).setAudience(aud)
      .setIssuedAt(Math.floor(Date.now() / 1000) - 3600)
      .setExpirationTime(exp)
      .sign(key);

  before(async () => {
    const pair = await generateKeyPair('ES256');
    const other = await generateKeyPair('ES256');
    priv = pair.privateKey; otherPriv = other.privateKey;
    const jwk = { ...(await exportJWK(pair.publicKey)), kid: 'k1', alg: 'ES256', use: 'sig' };
    const getKey = createLocalJWKSet({ keys: [jwk] });
    base = await listen(createJwtAuth({ getKey, issuer: ISS, audience: AUD }));
  });

  test('유효 토큰 → 200', async () => {
    const r = await call(base, '/api/body-parts', `Bearer ${await sign(priv)}`);
    assert.equal(r.status, 200);
  });
  test('만료 토큰 → 401', async () => {
    const t = await sign(priv, { exp: Math.floor(Date.now() / 1000) - 60 });
    assert.equal((await call(base, '/api/body-parts', `Bearer ${t}`)).status, 401);
  });
  test('서명 위조(다른 키로 서명, 같은 kid) → 401', async () => {
    const t = await sign(otherPriv);
    assert.equal((await call(base, '/api/body-parts', `Bearer ${t}`)).status, 401);
  });
  test('payload 변조 → 401', async () => {
    const t = await sign(priv);
    const [h, , s] = t.split('.');
    const evil = Buffer.from(JSON.stringify({ sub: 'admin', iss: ISS, aud: AUD, exp: 9999999999 })).toString('base64url');
    assert.equal((await call(base, '/api/body-parts', `Bearer ${h}.${evil}.${s}`)).status, 401);
  });
  test('audience 불일치 → 401', async () => {
    const t = await sign(priv, { aud: 'anon' });
    assert.equal((await call(base, '/api/body-parts', `Bearer ${t}`)).status, 401);
  });
  test('issuer 불일치 → 401', async () => {
    const t = await sign(priv, { iss: 'https://evil.example/auth/v1' });
    assert.equal((await call(base, '/api/body-parts', `Bearer ${t}`)).status, 401);
  });
  test('alg=none 토큰 → 401', async () => {
    const b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const t = `${b({ alg: 'none', typ: 'JWT' })}.${b({ sub: 'x', iss: ISS, aud: AUD, exp: 9999999999 })}.`;
    assert.equal((await call(base, '/api/body-parts', `Bearer ${t}`)).status, 401);
  });
  test('dev-token·토큰 없음·쓰레기 → 401', async () => {
    for (const t of ['Bearer dev-token', undefined, 'Bearer abc.def.ghi']) {
      assert.equal((await call(base, '/api/body-parts', t)).status, 401, String(t));
    }
  });
  test('/health는 인증 불필요', async () => {
    assert.equal((await call(base, '/health')).status, 200);
  });
});

describe('운영 가드', () => {
  const runServer = (env) => spawnSync(process.execPath, ['src/server.js'], {
    cwd: backDir, encoding: 'utf8', timeout: 15000,
    env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, ...env },
  });

  test('production + AUTH_MODE=dev → 프로세스 종료(코드 1)', () => {
    const r = runServer({ NODE_ENV: 'production', AUTH_MODE: 'dev', DB_MODE: 'supabase', PORT: '0' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /운영 가드/);
  });
  test('production + DB_MODE=local → 종료', () => {
    const r = runServer({ NODE_ENV: 'production', AUTH_MODE: 'supabase', DB_MODE: 'local', SUPABASE_URL: 'https://x.supabase.co', PORT: '0' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /운영 가드/);
  });
  test('production + 둘 다 dev/local → 종료', () => {
    const r = runServer({ NODE_ENV: 'production', AUTH_MODE: 'dev', DB_MODE: 'local', PORT: '0' });
    assert.equal(r.status, 1);
  });
  test('production + 미설정(기본값 dev/local 유입 방지) → 종료', () => {
    const r = runServer({ NODE_ENV: 'production', PORT: '0' });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /운영 가드/);
  });
  test('NODE_ENV 대소문자·공백 우회 불가', () => {
    assert.throws(() => loadConfig({ NODE_ENV: ' Production ', AUTH_MODE: 'dev', DB_MODE: 'local' }), /운영 가드/);
  });
  test('production + supabase/supabase는 가드 통과', () => {
    const c = loadConfig({ NODE_ENV: 'production', AUTH_MODE: 'supabase', DB_MODE: 'supabase', SUPABASE_URL: 'https://x.supabase.co' });
    assert.equal(c.authMode, 'supabase');
  });
  test('개발 환경(dev/local)은 허용, 기본값 dev/local', () => {
    const c = loadConfig({ NODE_ENV: 'development' });
    assert.equal(c.authMode, 'dev');
    assert.equal(c.dbMode, 'local');
  });
});
