import { createSqliteData } from './sqlite.js';
import { createSupabaseData } from './supabase.js';

/**
 * DB_MODE로 구현을 고른다. 라우트 코드는 어떤 구현인지 모른다.
 * @param {{ dbMode: string, sqlitePath: string }} config
 * @returns {import('./types.js').DataLayer}
 */
export function createDataLayer(config) {
  switch (config.dbMode) {
    case 'local':
      return createSqliteData(config.sqlitePath);
    case 'supabase':
      return createSupabaseData(config);
    default:
      throw new Error(`알 수 없는 DB_MODE: ${config.dbMode}`);
  }
}
