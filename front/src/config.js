// 환경변수 읽기. 프로덕션 빌드는 vite.config.js 가드가 dev/목업을 막는다.
const env = import.meta.env;

export const AUTH_MODE = env.VITE_AUTH_MODE || (env.PROD ? 'supabase' : 'dev');
// 목업: 개발 모드에서 미설정이면 켠다. 백엔드 연결은 VITE_API_MOCK=false 로 명시. 운영 빌드에서는 항상 꺼진다.
export const API_MOCK = env.PROD ? false : env.VITE_API_MOCK === undefined ? true : String(env.VITE_API_MOCK).toLowerCase() === 'true';
export const API_BASE_URL = (env.VITE_API_BASE_URL || 'http://localhost:4000').replace(/\/+$/, '');
export const SUPABASE_URL = env.VITE_SUPABASE_URL;
export const SUPABASE_ANON_KEY = env.VITE_SUPABASE_ANON_KEY;
export const DEV_TOKEN = 'dev-token';
