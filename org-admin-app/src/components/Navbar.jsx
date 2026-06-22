import { Link, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <nav style={{
      background: '#fff',
      borderBottom: '1px solid var(--border)',
      padding: '0 1.5rem',
      height: '60px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: 'var(--shadow)',
    }}>
      <Link to="/dashboard" style={{ textDecoration: 'none', fontWeight: 700, fontSize: '1.125rem', color: 'var(--primary)' }}>
        Flag Forge
      </Link>
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        <Link to="/dashboard" style={{ textDecoration: 'none', color: 'var(--text)', fontSize: '0.9375rem' }}>
          Dashboard
        </Link>
        <Link to="/flags" style={{ textDecoration: 'none', color: 'var(--text)', fontSize: '0.9375rem' }}>
          Feature Flags
        </Link>
        <span style={{ fontSize: '0.875rem', color: 'var(--muted)' }}>{user.name}</span>
        <button className="btn btn-outline" onClick={handleLogout} style={{ padding: '0.375rem 0.875rem' }}>
          Logout
        </button>
      </div>
    </nav>
  );
}
