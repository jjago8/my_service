import { createDevAuth } from './dev.js';
import { createSupabaseJwtAuth } from './jwt.js';

/** AUTH_MODE로 인증 미들웨어를 고른다. */
export function createAuth(config) {
  switch (config.authMode) {
    case 'dev':
      return createDevAuth();
    case 'supabase':
      return createSupabaseJwtAuth(config.supabaseUrl);
    default:
      throw new Error(`알 수 없는 AUTH_MODE: ${config.authMode}`);
  }
}
