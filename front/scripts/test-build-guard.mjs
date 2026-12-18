// 프로덕션 빌드 가드 확인: dev/목업/미설정이면 실패, supabase면 성공해야 한다.
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';

const cases = [
  { name: 'VITE_AUTH_MODE=dev', env: { VITE_AUTH_MODE: 'dev' }, expectFail: true },
  { name: 'VITE_AUTH_MODE 미설정', env: {}, expectFail: true },
  { name: 'supabase + VITE_API_MOCK=true', env: { VITE_AUTH_MODE: 'supabase', VITE_API_MOCK: 'true' }, expectFail: true },
  { name: 'VITE_AUTH_MODE=supabase', env: { VITE_AUTH_MODE: 'supabase' }, expectFail: false },
];
let bad = 0;
for (const c of cases) {
  const env = { ...process.env, VITE_AUTH_MODE: '', VITE_API_MOCK: '', ...c.env };
  const r = spawnSync('npx', ['vite', 'build', '--outDir', 'dist-guard-test', '--emptyOutDir'], { env, shell: true, encoding: 'utf8' });
  const failed = r.status !== 0;
  const ok = failed === c.expectFail;
  if (!ok) bad++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${c.name} -> 빌드 ${failed ? '실패' : '성공'} (기대: ${c.expectFail ? '실패' : '성공'})`);
}
rmSync('dist-guard-test', { recursive: true, force: true });
process.exit(bad ? 1 : 0);
