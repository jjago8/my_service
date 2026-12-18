import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { auth } from './index.js';
import { setUnauthorizedHandler } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    auth.getSession().then((s) => {
      if (alive) {
        setSession(s);
        setLoading(false);
      }
    }).catch(() => alive && setLoading(false));
    const off = auth.onChange((s) => alive && setSession(s));
    return () => {
      alive = false;
      off();
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      await auth.signOut();
    } finally {
      setSession(null);
    }
  }, []);

  // API가 401을 돌려주면 로그아웃 처리 (보호 라우트가 /login 으로 보낸다)
  useEffect(() => {
    setUnauthorizedHandler(() => signOut());
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const value = useMemo(
    () => ({
      session,
      loading,
      mode: auth.mode,
      signIn: async (e, p) => setSession(await auth.signIn(e, p)),
      signUp: async (e, p) => setSession(await auth.signUp(e, p)),
      signOut,
    }),
    [session, loading, signOut]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
