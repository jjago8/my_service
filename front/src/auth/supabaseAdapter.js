// TODO(WU-05): @supabase/supabase-js 로 구현한다. (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY — 공개 키만 사용)
// 인터페이스는 devAdapter와 동일:
//   mode: 'supabase'
//   getSession(): Promise<{ access_token, user: { email } } | null>
//   signUp(email, password): Promise<session>   // 이메일 확인 OFF → 가입 직후 세션 생성
//   signIn(email, password): Promise<session>
//   signOut(): Promise<void>
//   onChange(cb): () => void                    // 세션 변화 구독, 해제 함수 반환
// 실패 시 Error(message)를 던진다. 화면이 보여줄 수 있도록 사용자용 한국어 문구로 변환할 것
// (중복 이메일, 약한 비밀번호, 잘못된 로그인 정보 등).
const notImplemented = () => {
  throw new Error('Supabase 인증은 아직 구현되지 않았습니다. (WU-05)');
};

export const supabaseAdapter = {
  mode: 'supabase',
  getSession: notImplemented,
  signUp: notImplemented,
  signIn: notImplemented,
  signOut: notImplemented,
  onChange: notImplemented,
};
