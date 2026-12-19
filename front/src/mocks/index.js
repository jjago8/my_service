// 목업 API (VITE_API_MOCK=true). 백엔드와 같은 응답 형태/오류 규칙을 흉내 낸다. (2_TECH_SPEC 7장)
// 시나리오 강제: URL에 ?mock=empty | error | 401 | slow 를 붙이면 세션 동안 유지, ?mock=off 로 해제.
import { bodyParts, stretches, relations } from './data.js';
import { DEV_TOKEN } from '../config.js';

const SKEY = 'mockScenario';

export function getScenario() {
  try {
    if (typeof location !== 'undefined') {
      const q = new URLSearchParams(location.search).get('mock');
      if (q === 'off') sessionStorage.removeItem(SKEY);
      else if (q) sessionStorage.setItem(SKEY, q);
    }
    return sessionStorage.getItem(SKEY) || '';
  } catch {
    return '';
  }
}

class MockHttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));

function parseId(raw) {
  if (!/^\d+$/.test(raw)) throw new MockHttpError(400, '잘못된 요청입니다.');
  return Number(raw);
}

export async function mockRequest(path, token, scenario = getScenario()) {
  await wait(scenario === 'slow' ? 1500 : 150);
  if (token !== DEV_TOKEN || scenario === '401') throw new MockHttpError(401, '인증이 필요합니다.');
  if (scenario === 'error') throw new MockHttpError(500, '서버 오류가 발생했습니다.');

  if (path === '/api/body-parts') {
    if (scenario === 'empty') return [];
    return clone([...bodyParts].sort((a, b) => a.sort_order - b.sort_order).map(({ id, name }) => ({ id, name })));
  }
  let m = path.match(/^\/api\/body-parts\/([^/]+)\/stretches$/);
  if (m) {
    const id = parseId(m[1]);
    if (!bodyParts.some((b) => b.id === id)) throw new MockHttpError(404, '찾을 수 없습니다.');
    if (scenario === 'empty') return [];
    return clone(
      stretches
        .filter((s) => s.body_part_id === id)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map(({ id, name, image_url, image_alt, duration_label }) => ({ id, name, image_url, image_alt, duration_label }))
    );
  }
  m = path.match(/^\/api\/body-parts\/([^/]+)\/related$/);
  if (m) {
    const id = parseId(m[1]);
    if (!bodyParts.some((b) => b.id === id)) throw new MockHttpError(404, '찾을 수 없습니다.');
    if (scenario === 'empty') return [];
    return clone(
      relations
        .filter((r) => r.body_part_id === id)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((r) => ({ id: r.related_body_part_id, name: bodyParts.find((b) => b.id === r.related_body_part_id).name, reason: r.reason, image_url: r.image_url, image_alt: r.image_alt }))
    );
  }
  m = path.match(/^\/api\/stretches\/([^/]+)$/);
  if (m) {
    const s = stretches.find((x) => x.id === parseId(m[1]));
    if (!s) throw new MockHttpError(404, '찾을 수 없습니다.');
    return clone(s);
  }
  throw new MockHttpError(404, '찾을 수 없습니다.');
}
