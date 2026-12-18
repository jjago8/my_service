import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * 환경변수 → 설정. 잘못된 값이면 예외를 던진다.
 * @param {NodeJS.ProcessEnv} env
 */
export function loadConfig(env = process.env) {
  const dbMode = env.DB_MODE ?? 'local';
  if (!['local', 'supabase'].includes(dbMode)) throw new Error(`알 수 없는 DB_MODE: ${dbMode}`);
  return {
    nodeEnv: env.NODE_ENV ?? 'development',
    port: Number(env.PORT ?? 4000),
    corsOrigins: (env.CORS_ORIGIN ?? 'http://localhost:5173')
      .split(',').map((s) => s.trim()).filter(Boolean),
    dbMode,
    sqlitePath: path.resolve(backDir, env.SQLITE_PATH ?? '../db/local.sqlite'),
  };
}
