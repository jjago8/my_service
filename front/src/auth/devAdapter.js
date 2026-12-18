// 개발용 가짜 인증 (VITE_AUTH_MODE=dev). Supabase를 호출하지 않고 고정 토큰을 세션으로 저장한다.
// 운영 빌드에는 포함되면 안 된다: 빌드 가드(vite.config.js) + 아래 런타임 가드.
import { DEV_TOKEN } from '../config.js';

const KEY = 'dev-auth-session';
const listeners = new Set();

function guard() {
  if (import.meta.env.PROD) throw new Error('개발용 인증은 운영 빌드에서 사용할 수 없습니다.');
}
function read() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    return s && s.access_token === DEV_TOKEN ? s : null;
  } catch {
    return null;
  }
}
function emit() {
  const s = read();
  listeners.forEach((cb) => cb(s));
}
function start(email) {
  localStorage.setItem(KEY, JSON.stringify({ access_token: DEV_TOKEN, user: { email: email || 'dev@example.com' } }));
  emit();
  return read();
}

export const devAdapter = {
  mode: 'dev',
  async getSession() {
    guard();
    return read();
  },
  async signUp(email) {
    guard();
    return start(email);
  },
  async signIn(email) {
    guard();
    return start(email);
  },
  async signOut() {
    guard();
    localStorage.removeItem(KEY);
    emit();
  },
  /** @returns {() => void} 구독 해제 */
  onChange(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
};
