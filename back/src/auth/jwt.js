import { createRemoteJWKSet, jwtVerify } from 'jose';
import { extractBearer, unauthorized } from './bearer.js';

/**
 * AUTH_MODE=supabase: JWKS 공개키로 서명·만료·iss·aud 검증.
 * @param {{ getKey: import('jose').JWTVerifyGetKey | import('jose').CryptoKey, issuer: string, audience: string }} opts
 *        getKey: JWKS 키 조회 함수 (운영: createRemoteJWKSet, 테스트: createLocalJWKSet)
 */
export function createJwtAuth({ getKey, issuer, audience }) {
  return async (req, res, next) => {
    const token = extractBearer(req);
    if (!token) return unauthorized(res);
    try {
      const { payload } = await jwtVerify(token, getKey, {
        issuer,
        audience,
        algorithms: ['ES256', 'RS256'], // alg:none·HS256 혼동 공격 차단
        requiredClaims: ['sub', 'exp'],
      });
      req.user = { id: payload.sub, email: payload.email };
      return next();
    } catch {
      return unauthorized(res); // 사유는 응답에 노출하지 않는다
    }
  };
}

/** Supabase 프로젝트 URL로 운영용 검증기 구성. */
export function createSupabaseJwtAuth(supabaseUrl) {
  const base = supabaseUrl.replace(/\/+$/, '');
  return createJwtAuth({
    getKey: createRemoteJWKSet(new URL(`${base}/auth/v1/.well-known/jwks.json`)),
    issuer: `${base}/auth/v1`,
    audience: 'authenticated',
  });
}
