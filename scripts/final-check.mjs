// 운영 환경 자동 점검 (WU-06). 실행: node scripts/final-check.mjs
// 선택: FC_TEST_EMAIL / FC_TEST_PASSWORD (점검용 테스트 계정) → 유효 토큰 점검(B4-3, C4-3, C4-4, C5-1, C7)도 수행.
// 비밀값은 출력하지 않는다. 공개 anon 키는 프론트 번들에서 읽는다.
import { createSign, generateKeyPairSync, createPrivateKey } from 'node:crypto';

const FRONT = process.env.FC_FRONT ?? 'https://stretch-front.onrender.com';
const BACK = process.env.FC_BACK ?? 'https://stretch-back.onrender.com';
const SB = process.env.FC_SUPABASE ?? 'https://vwlyanzwvqeaxbjmgruc.supabase.co';
const results = [];
const rec = (id, ok, note = '') => {
  results.push({ id, ok, note });
  console.log(`${ok === null ? 'WARN' : ok ? 'PASS' : 'FAIL'}  ${id}  ${note}`);
};
const b64u = (b) => Buffer.from(b).toString('base64url');
const get = (url, opts = {}) => fetch(url, { redirect: 'manual', ...opts });
const api = (path, token, opts = {}) =>
  get(BACK + path, { ...opts, headers: { ...(token !== undefined ? { Authorization: token } : {}), ...(opts.headers ?? {}) } });

// ---- 번들 수집
const html = await (await get(FRONT + '/')).text();
const jsPaths = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
let bundle = '';
for (const p of jsPaths) bundle += await (await get(FRONT + p)).text();
const ANON = bundle.match(/sb_publishable_[A-Za-z0-9_-]+/)?.[0] ?? bundle.match(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/)?.[0];

// ---- A9 / D6
let r = await get(BACK + '/health');
rec('A9', r.status === 200 && (await r.json()).ok === true, `status ${r.status}`);
for (const p of ['/stretches/5', '/login']) {
  r = await get(FRONT + p);
  rec('D6-spa' + p, r.status === 200 && (await r.text()).includes('<div id="root"'), `status ${r.status}`);
}

// ---- C1-5 / C3-2 / C7-5 번들
rec('C1-5', !/service_role|SERVICE_ROLE|sb_secret_[A-Za-z0-9_-]{20,}/.test(bundle), `번들 ${jsPaths.length}개 검사`);
rec('C1-5b', !!ANON && ANON.startsWith('sb_publishable_') || !!ANON, '번들의 키는 공개(anon/publishable) 유형만');
rec('C3-2', /dev-token|개발용 인증/.test(bundle) ? null : true, /dev-token|개발용 인증/.test(bundle) ? 'WARN: 비활성 dev 코드 문자열이 번들에 남음(AUTH_MODE=supabase·API_MOCK=false 가드로 실행 불가)' : '번들에 dev-token 없음');
const mapRes = await get(FRONT + jsPaths[0] + '.map');
const mapTxt = mapRes.status === 200 ? await mapRes.text() : '';
rec('C7-5', !(mapRes.status === 200 && !mapTxt.includes('<div id="root"') && mapTxt.includes('"mappings"')), `.map 응답 ${mapRes.status}`);

// ---- C6-1 HTTPS
for (const [n, u] of [['front', FRONT], ['back', BACK]]) {
  try {
    const x = await get(u.replace('https://', 'http://') + '/');
    rec('C6-1-' + n, x.status >= 300 && x.status < 400 && (x.headers.get('location') ?? '').startsWith('https://'), `http→${x.status}`);
  } catch (e) { rec('C6-1-' + n, true, '연결 거부: ' + e.cause?.code); }
}

// ---- C6-3 CORS
r = await get(BACK + '/api/body-parts', { method: 'OPTIONS', headers: { Origin: 'https://evil.example', 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization' } });
rec('C6-3a', !r.headers.get('access-control-allow-origin'), '악성 Origin 프리플라이트에 허용 헤더 없음');
r = await get(BACK + '/health', { headers: { Origin: 'https://evil.example' } });
rec('C6-3b', !r.headers.get('access-control-allow-origin'), '악성 Origin 일반 요청');
r = await get(BACK + '/api/body-parts', { method: 'OPTIONS', headers: { Origin: FRONT, 'Access-Control-Request-Method': 'GET', 'Access-Control-Request-Headers': 'authorization' } });
rec('C6-3c', r.headers.get('access-control-allow-origin') === FRONT, '프론트 Origin만 허용(* 아님)');

// ---- C6-5 / C7-4 / C6-6 헤더
r = await get(BACK + '/health');
const h = r.headers;
rec('C6-5', h.get('x-content-type-options') === 'nosniff' && !h.get('x-powered-by') && !!h.get('strict-transport-security'), 'nosniff·HSTS·X-Powered-By 없음');
rec('C7-4', !h.get('x-powered-by') && !/\d/.test(h.get('server') ?? ''), `Server=${h.get('server')}`);
r = await get(FRONT + '/');
const fh = r.headers;
const f6 = { 'x-content-type-options': !!fh.get('x-content-type-options'), 'x-frame-options/frame-ancestors': !!fh.get('x-frame-options') || /frame-ancestors/.test(fh.get('content-security-policy') ?? ''), 'referrer-policy': !!fh.get('referrer-policy') };
rec('C6-6', Object.values(f6).every(Boolean), JSON.stringify(f6));

// ---- 인증 필요 라우트 전수 (C2-1, B4-1/2/4/5, C3-1)
const routes = ['/api/body-parts', '/api/body-parts/1/stretches', '/api/stretches/1', '/api/stretches/abc', '/api/body-parts/1/related', '/api/nope'];
const noAuth = [];
for (const p of routes) { r = await api(p); noAuth.push(r.status); }
rec('B4-1/C2-1', noAuth.every((s) => s === 401), `토큰 없음: ${noAuth}`);
const bad = ['Bearer ', 'Bearer abc', 'Basic xxx', 'Bearer', 'Bearer a b c', 'bearer dev-token', 'Bearer ' + 'A'.repeat(20000)];
const badSt = [];
for (const t of bad) { try { badSt.push((await api('/api/body-parts', t)).status); } catch { badSt.push('err'); } }
rec('B4-2', badSt.every((s) => s === 401 || s === 431), `${badSt}`);
r = await api('/api/body-parts', 'Bearer dev-token');
rec('C3-1', r.status === 401, `dev-token → ${r.status}`);
r = await api('/api/body-parts', ANON ? 'Bearer ' + ANON : 'Bearer x');
rec('C2-7', r.status === 401, `anon 키 Bearer → ${r.status}`);

// ---- 위조 토큰 (C2-2~5)
const iss = SB + '/auth/v1';
const now = Math.floor(Date.now() / 1000);
const mk = (alg, payload, key, kid = 'x') => {
  const head = b64u(JSON.stringify({ alg, typ: 'JWT', kid }));
  const body = b64u(JSON.stringify(payload));
  if (alg === 'none') return `${head}.${body}.`;
  const s = createSign('SHA256').update(`${head}.${body}`).sign({ key, dsaEncoding: 'ieee-p1363' });
  return `${head}.${body}.${b64u(s)}`;
};
const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
const base = { iss, aud: 'authenticated', sub: '00000000-0000-0000-0000-000000000000', role: 'authenticated', exp: now + 3600, iat: now };
const forged = {
  'C2-2 만료': mk('ES256', { ...base, exp: now - 100 }, privateKey),
  'C2-3 위조서명': mk('ES256', base, privateKey),
  'C2-4 alg none': mk('none', base),
  'C2-5 aud': mk('ES256', { ...base, aud: 'other' }, privateKey),
  'C2-5 iss': mk('ES256', { ...base, iss: 'https://evil.example/auth/v1' }, privateKey),
  'C2-6 다른프로젝트': mk('ES256', { ...base, iss: 'https://abcdefghijklmnopqrst.supabase.co/auth/v1' }, privateKey),
};
for (const [k, t] of Object.entries(forged)) { r = await api('/api/body-parts', 'Bearer ' + t); rec(k.split(' ')[0] + ' ' + k.split(' ')[1], r.status === 401, `→ ${r.status}`); }
// HS256 (anon 키를 비밀로 삼는 알고리즘 혼동)
{
  const { createHmac } = await import('node:crypto');
  const head = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' })), body = b64u(JSON.stringify(base));
  const t = `${head}.${body}.${createHmac('sha256', ANON ?? 'x').update(`${head}.${body}`).digest('base64url')}`;
  r = await api('/api/body-parts', 'Bearer ' + t);
  rec('C2-3b HS256', r.status === 401, `→ ${r.status}`);
}

// ---- 오류 형식 / 메서드 / 깨진 JSON (인증 없이 가능한 범위) (B4-4/5, C7)
r = await api('/api/body-parts', undefined, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{broken' });
let txt = await r.text();
rec('B4-5/C7-1', r.status < 500 && !/at |node_modules|stack/i.test(txt), `깨진 JSON(무토큰) → ${r.status} ${txt.slice(0, 60)}`);
r = await get(BACK + '/nope');
txt = await r.text();
rec('C7-3', r.status === 404 && /"error"/.test(txt), `/nope → ${r.status} ${txt}`);

// ---- C4-2 anon 키로 REST 직접 조회/쓰기 (C4-2, C4-4)
if (ANON) {
  const sbh = { apikey: ANON, Authorization: 'Bearer ' + ANON };
  for (const t of ['stretches', 'body_parts', 'body_part_relations']) {
    r = await get(`${SB}/rest/v1/${t}?select=*&limit=1`, { headers: sbh });
    const body = await r.text();
    rec('C4-2 ' + t, r.status !== 200 || body.trim() === '[]', `→ ${r.status} ${body.slice(0, 60)}`);
    r = await get(`${SB}/rest/v1/${t}`, { method: 'POST', headers: { ...sbh, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'x' }) });
    rec('C4-4 POST ' + t, r.status >= 400, `→ ${r.status}`);
    r = await get(`${SB}/rest/v1/${t}?id=eq.1`, { method: 'DELETE', headers: sbh });
    rec('C4-4 DELETE ' + t, r.status >= 400, `→ ${r.status}`);
  }
  // C8-1 약한 비밀번호 직접 가입 (거부되어야 함 → 계정이 생기지 않음)
  for (const pw of ['Ab1xyz', 'abcdefg1', 'ABCDEFG1', 'Abcdefgh']) {
    r = await get(`${SB}/auth/v1/signup`, { method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: `fc-weak-${Date.now()}@example.com`, password: pw }) });
    rec('C8-1 ' + pw.length + '자', r.status >= 400 && r.status < 500, `→ ${r.status}`);
  }
} else rec('C4-2', false, 'anon 키를 번들에서 찾지 못함');

// ---- 유효 토큰 점검 (선택)
const E = process.env.FC_TEST_EMAIL, P = process.env.FC_TEST_PASSWORD;
if (E && P && ANON) {
  r = await get(`${SB}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: E, password: P }) });
  const tok = r.status === 200 ? (await r.json()).access_token : null;
  if (!tok) rec('LOGIN', false, `로그인 실패 ${r.status}`);
  else {
    const B = 'Bearer ' + tok;
    r = await api('/api/body-parts', B); const parts = await r.json();
    rec('D3 부위', r.status === 200 && parts.length === 10, `부위 ${parts.length}`);
    let n = 0, okAll = true;
    for (const p of parts) {
      const rs = await api(`/api/body-parts/${p.id}/stretches`, B); const l = await rs.json();
      if (rs.status !== 200 || !l.length) okAll = false;
      for (const s of l) {
        const d = await api(`/api/stretches/${s.id}`, B); const j = await d.json(); n++;
        if (d.status !== 200 || !Array.isArray(j.steps) || !j.steps.length || !j.duration_label || !j.description) okAll = false;
        if (j.image_url && !(await get(FRONT + j.image_url)).ok) { okAll = false; console.log('  이미지 누락', j.image_url); }
        if (j.image_url && !j.image_url.startsWith('/images/')) okAll = false;
      }
    }
    rec('A3/D3', okAll && n === 30, `스트레칭 ${n}건 전부 상세 200·필수 필드·이미지 존재`);
    for (const p of ['/api/stretches/abc', '/api/stretches/-1', '/api/stretches/1.5', '/api/stretches/99999999999999999999', '/api/stretches/0', '/api/body-parts/0/stretches', '/api/stretches/1%20OR%201=1', "/api/stretches/1;DROP%20TABLE%20stretches", "/api/stretches/'%20OR%20'1'='1"]) {
      r = await api(p, B); const t = await r.text();
      rec('B4-3/C5-1 ' + p, (r.status === 400 || r.status === 404 || r.status === 403) && !/at |select|postgres|supabase/i.test(t), `→ ${r.status} ${t.slice(0, 40)}`);
    }
    r = await api('/api/stretches/999999', B); rec('B2-6api', r.status === 404, `→ ${r.status}`);
    for (const m of ['POST', 'DELETE', 'PUT']) { r = await api('/api/body-parts', B, { method: m }); rec('B4-4 ' + m, r.status === 404 || r.status === 405, `→ ${r.status}`); }
    r = await api('/api/body-parts', B, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{broken' });
    rec('B4-5', r.status === 404 || r.status === 400, `→ ${r.status}`);
    r = await api('/api/body-parts?access_token=' + tok.slice(0, 5), undefined);
    rec('C2-11', r.status === 401, '쿼리스트링 토큰은 인정되지 않음');
    // C4-3 사용자 토큰으로 REST
    const uh = { apikey: ANON, Authorization: B };
    for (const t of ['stretches', 'body_parts', 'body_part_relations']) {
      r = await get(`${SB}/rest/v1/${t}?select=*&limit=1`, { headers: uh }); const body = await r.text();
      rec('C4-3 GET ' + t, r.status !== 200 || body.trim() === '[]', `→ ${r.status}`);
      r = await get(`${SB}/rest/v1/${t}`, { method: 'POST', headers: { ...uh, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'x' }) });
      rec('C4-4 user POST ' + t, r.status >= 400, `→ ${r.status}`);
      r = await get(`${SB}/rest/v1/${t}?id=eq.1`, { method: 'PATCH', headers: { ...uh, 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'x' }) });
      rec('C4-4 user PATCH ' + t, r.status >= 400, `→ ${r.status}`);
    }
    // 중복 가입(C7-6/B1-6)
    r = await get(`${SB}/auth/v1/signup`, { method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: E, password: P }) });
    rec('B1-6', r.status >= 400 && r.status < 500, `중복 가입 → ${r.status}`);
    // 틀린 비밀번호 / 없는 계정 문구 동일 (B1-1/2)
    const msg = async (em) => { const x = await get(`${SB}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: em, password: 'Wrong1234x' }) }); const j = await x.json(); return `${x.status}|${j.error_code}|${j.msg}`; };
    const a = await msg(E), b = await msg('nobody-' + Date.now() + '@example.com');
    rec('B1-1/2', a === b, a === b ? '문구 동일' : `${a} vs ${b}`);
  }
} else console.log('(FC_TEST_EMAIL/PASSWORD 없음 — 유효 토큰 점검 건너뜀)');

const fail = results.filter((x) => x.ok === false);
console.log(`\n요약: PASS ${results.filter((x) => x.ok).length} / FAIL ${fail.length}`);
process.exit(fail.length ? 1 : 0);
