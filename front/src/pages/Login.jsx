import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import AuthForm from './AuthForm.jsx';

export default function Login() {
  const { session, loading } = useAuth();
  if (!loading && session) return <Navigate to="/" replace />;
  return <AuthForm kind="login" />;
}
