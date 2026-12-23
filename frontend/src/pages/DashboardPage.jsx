import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="auth-page">
      <div className="auth-backdrop" aria-hidden="true">
        <div className="auth-blob auth-blob-1" />
        <div className="auth-blob auth-blob-2" />
      </div>

      <main className="auth-card dashboard-card" role="main">
        <div className="auth-header">
          <BrandLogo />
          <h1 className="auth-title">Welcome, {user?.name}</h1>
          <p className="auth-subtitle">{user?.email}</p>
        </div>

        <p className="dashboard-note">
          You are signed in. Notes dashboard UI will live here in the next PR.
        </p>

        <button type="button" className="auth-submit" onClick={handleLogout}>
          Sign out
        </button>
      </main>
    </div>
  );
}
