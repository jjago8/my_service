import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// 운영 유입 방지 가드: 프로덕션 빌드에서는 개발용 인증/목업이 남아 있으면 빌드를 실패시킨다.
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  if (command === 'build' && mode === 'production') {
    if (env.VITE_AUTH_MODE !== 'supabase') {
      throw new Error(
        `[빌드 가드] 프로덕션 빌드는 VITE_AUTH_MODE=supabase 여야 합니다. (현재: ${env.VITE_AUTH_MODE || '미설정'}) 개발용 인증은 운영에 포함될 수 없습니다.`
      );
    }
    if (String(env.VITE_API_MOCK).toLowerCase() === 'true') {
      throw new Error('[빌드 가드] 프로덕션 빌드에서는 VITE_API_MOCK=true 를 사용할 수 없습니다.');
    }
  }
  return {
    plugins: [react()],
    server: { port: 5173 },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test-setup.js'],
      css: false,
      // .env.local(실제 백엔드 연결용)과 무관하게 단위 테스트는 항상 목업·dev 인증으로 실행한다.
      env: { VITE_API_MOCK: 'true', VITE_AUTH_MODE: 'dev' },
    },
  };
});
