import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Layout({ children }) {
  const { session, mode, signOut } = useAuth();
  const navigate = useNavigate();
  const logout = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };
  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">스트레칭 가이드</Link>
        <div className="topbar-right">
          {mode === 'dev' && <span className="badge" title="Supabase를 사용하지 않는 로컬 개발용 인증입니다">개발용 인증</span>}
          {session && (
            <>
              <span className="user">{session.user?.email}</span>
              <button type="button" className="btn-link" onClick={logout}>로그아웃</button>
            </>
          )}
        </div>
      </header>
      <main className="container">{children}</main>
    </>
  );
}
