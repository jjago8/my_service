import crypto from 'node:crypto';
import { extractBearer, unauthorized } from './bearer.js';

/** 개발용 고정 토큰. 로컬 단계 전용 — 운영 가드가 production에서 이 모드를 차단한다. */
export const DEV_TOKEN = 'dev-token';

const sha = (s) => crypto.createHash('sha256').update(s).digest();

/** AUTH_MODE=dev: Bearer dev-token만 통과. */
export function createDevAuth() {
  return (req, res, next) => {
    const token = extractBearer(req);
    if (token && crypto.timingSafeEqual(sha(token), sha(DEV_TOKEN))) {
      req.user = { id: 'dev-user', dev: true };
      return next();
    }
    return unauthorized(res);
  };
}
