import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * 운영 가드: 개발용 인증·로컬 DB가 운영에 남지 않도록 한다.
 * production에서는 AUTH_MODE/DB_MODE를 명시해야 하며 dev/local이면 예외.
 */
export function assertProductionGuard(nodeEnv, authMode, dbMode) {
  if (nodeEnv !== 'production') return;
  const problems = [];
  if (authMode !== 'supabase') problems.push(`AUTH_MODE=${authMode ?? '(미설정)'} (supabase여야 함)`);
  if (dbMode !== 'supabase') problems.push(`DB_MODE=${dbMode ?? '(미설정)'} (supabase여야 함)`);
  if (problems.length) {
    throw new Error(`운영 가드: NODE_ENV=production에서 허용되지 않는 설정 — ${problems.join(', ')}`);
  }
}

/**
 * 환경변수 → 설정. 잘못된 값이거나 운영 가드에 걸리면 예외.
 * @param {NodeJS.ProcessEnv} env
 */
export function loadConfig(env = process.env) {
  const nodeEnv = (env.NODE_ENV ?? 'development').trim().toLowerCase();
  const rawAuth = env.AUTH_MODE?.trim() || undefined;
  const rawDb = env.DB_MODE?.trim() || undefined;

  // 가드는 기본값 적용 전의 값으로 검사한다 (production에서 미설정도 거부).
  assertProductionGuard(nodeEnv, rawAuth, rawDb);

  const authMode = rawAuth ?? 'dev';
  const dbMode = rawDb ?? 'local';
  if (!['dev', 'supabase'].includes(authMode)) throw new Error(`알 수 없는 AUTH_MODE: ${authMode}`);
  if (!['local', 'supabase'].includes(dbMode)) throw new Error(`알 수 없는 DB_MODE: ${dbMode}`);
  if (authMode === 'supabase' && !env.SUPABASE_URL) {
    throw new Error('AUTH_MODE=supabase에는 SUPABASE_URL이 필요합니다.');
  }

  return {
    nodeEnv,
    port: Number(env.PORT ?? 4000),
    corsOrigins: (env.CORS_ORIGIN ?? 'http://localhost:5173')
      .split(',').map((s) => s.trim()).filter(Boolean),
    authMode,
    dbMode,
    supabaseUrl: env.SUPABASE_URL,
    supabaseServiceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
    sqlitePath: path.resolve(backDir, env.SQLITE_PATH ?? '../db/local.sqlite'),
  };
}
