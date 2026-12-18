import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { PASSWORD_RULES_TEXT, validateEmail, validatePassword } from '../auth/password.js';

// 가입/로그인 공용 폼. 가입 시에만 비밀번호 규칙을 검증한다.
export default function AuthForm({ kind }) {
  const isSignup = kind === 'signup';
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    const errs = [];
    const emailErr = validateEmail(email);
    if (emailErr) errs.push(emailErr);
    if (isSignup) errs.push(...validatePassword(password));
    else if (!password) errs.push('비밀번호를 입력해 주세요.');
    setErrors(errs);
    if (errs.length) return;
    setBusy(true);
    try {
      await (isSignup ? signUp : signIn)(email.trim(), password);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setErrors([err.message || '처리 중 오류가 발생했습니다.']);
      setBusy(false);
    }
  }

  return (
    <section className="card auth-card">
      <h1>{isSignup ? '회원가입' : '로그인'}</h1>
      <form onSubmit={onSubmit} noValidate>
        <label>
          이메일
          <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>
          비밀번호
          <input
            type="password"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {isSignup && <p className="hint">{PASSWORD_RULES_TEXT}</p>}
        {errors.length > 0 && (
          <ul className="form-errors" role="alert">
            {errors.map((m) => <li key={m}>{m}</li>)}
          </ul>
        )}
        <button type="submit" className="btn primary" disabled={busy}>{busy ? '처리 중…' : isSignup ? '가입하기' : '로그인'}</button>
      </form>
      <p className="alt">
        {isSignup ? <>이미 계정이 있나요? <Link to="/login">로그인</Link></> : <>계정이 없나요? <Link to="/signup">회원가입</Link></>}
      </p>
    </section>
  );
}
