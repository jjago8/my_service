// 비밀번호 규칙 (UX용 검증; 신뢰 기준은 Supabase Auth 서버 설정): 8자 이상 + 영문 대문자·소문자 + 숫자
export const PASSWORD_RULES_TEXT = '8자 이상, 영문 대문자·소문자·숫자를 각각 1개 이상 포함해야 합니다.';

/** @returns {string[]} 위반 항목 메시지 (비어 있으면 통과) */
export function validatePassword(pw) {
  const errors = [];
  const v = typeof pw === 'string' ? pw : '';
  if (v.length < 8) errors.push('비밀번호는 8자 이상이어야 합니다.');
  if (!/[A-Z]/.test(v)) errors.push('영문 대문자를 1개 이상 포함해야 합니다.');
  if (!/[a-z]/.test(v)) errors.push('영문 소문자를 1개 이상 포함해야 합니다.');
  if (!/[0-9]/.test(v)) errors.push('숫자를 1개 이상 포함해야 합니다.');
  return errors;
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || '').trim()) ? null : '올바른 이메일 주소를 입력해 주세요.';
}
