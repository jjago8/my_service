// Supabase Auth 어댑터 (VITE_AUTH_MODE=supabase, 운영 빌드는 항상 이것). 공개(anon/publishable) 키만 사용한다.
// 인터페이스는 devAdapter와 동일. 실패 시 사용자용 한국어 문구의 Error를 던진다.
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config.js';

let client;
function sb() {
  if (!client) {
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      throw new Error('인증 설정이 없습니다. 관리자에게 문의해 주세요.');
    }
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    });
  }
  return client;
}

const toSession = (s) => (s ? { access_token: s.access_token, user: { email: s.user?.email } } : null);

function friendly(error, fallback) {
  const code = error?.code || '';
  const msg = (error?.message || '').toLowerCase();
  if (code === 'user_already_exists' || msg.includes('already registered')) return '이미 가입된 이메일입니다.';
  if (code === 'weak_password') return '비밀번호는 8자 이상이며 영문 대문자·소문자·숫자를 모두 포함해야 합니다.';
  if (code === 'invalid_credentials' || msg.includes('invalid login')) return '이메일 또는 비밀번호가 올바르지 않습니다.';
  if (code === 'validation_failed' || code === 'email_address_invalid' || msg.includes('invalid')) return '이메일 형식을 확인해 주세요.';
  if (code === 'over_request_rate_limit' || code === 'over_email_send_rate_limit' || error?.status === 429) {
    return '요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.';
  }
  return fallback;
}

export const supabaseAdapter = {
  mode: 'supabase',
  async getSession() {
    const { data } = await sb().auth.getSession();
    return toSession(data.session);
  },
  async signUp(email, password) {
    const { data, error } = await sb().auth.signUp({ email, password });
    if (error) throw new Error(friendly(error, '가입에 실패했습니다. 잠시 후 다시 시도해 주세요.'));
    // 이메일 확인 OFF → 세션이 바로 생긴다. 없으면(설정 불일치) 안내한다.
    if (!data.session) throw new Error('가입은 되었지만 로그인되지 않았습니다. 로그인해 주세요.');
    return toSession(data.session);
  },
  async signIn(email, password) {
    const { data, error } = await sb().auth.signInWithPassword({ email, password });
    if (error) throw new Error(friendly(error, '로그인에 실패했습니다. 잠시 후 다시 시도해 주세요.'));
    return toSession(data.session);
  },
  async signOut() {
    await sb().auth.signOut();
  },
  /** @returns {() => void} 구독 해제 */
  onChange(cb) {
    const { data } = sb().auth.onAuthStateChange((_event, session) => cb(toSession(session)));
    return () => data.subscription.unsubscribe();
  },
};
