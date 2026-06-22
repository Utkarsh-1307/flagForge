import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import client from '../api/client';

export default function Dashboard() {
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    client
      .get('/feature-flags')
      .then(({ data }) => setFlags(data.data))
      .finally(() => setLoading(false));
  }, []);

  const total = flags.length;
  const enabled = flags.filter((f) => f.enabled).length;
  const disabled = total - enabled;

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <>
      <Navbar />
      <div className="container" style={{ paddingTop: '2rem' }}>
        <div className="page-header">
          <div>
            <h1>Dashboard</h1>
            <p style={{ color: 'var(--muted)', marginTop: '0.25rem' }}>
              Welcome back, {user.name}
            </p>
          </div>
          <Link to="/flags" className="btn btn-primary">
            Manage Flags
          </Link>
        </div>

        {loading ? (
          <p style={{ color: 'var(--muted)' }}>Loading…</p>
        ) : (
          <>
            <div className="stat-grid">
              <div className="stat-card">
                <div className="stat-value">{total}</div>
                <div className="stat-label">Total Flags</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: 'var(--success)' }}>{enabled}</div>
                <div className="stat-label">Enabled</div>
              </div>
              <div className="stat-card">
                <div className="stat-value" style={{ color: 'var(--muted)' }}>{disabled}</div>
                <div className="stat-label">Disabled</div>
              </div>
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>
                Recent Flags
              </h2>
              {flags.length === 0 ? (
                <p style={{ color: 'var(--muted)' }}>
                  No flags yet.{' '}
                  <Link to="/flags" style={{ color: 'var(--primary)' }}>
                    Create your first flag
                  </Link>
                </p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Feature Key</th>
                      <th>Status</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {flags.slice(0, 5).map((flag) => (
                      <tr key={flag._id}>
                        <td style={{ fontFamily: 'monospace' }}>{flag.featureKey}</td>
                        <td>
                          <span className={`badge ${flag.enabled ? 'badge-enabled' : 'badge-disabled'}`}>
                            {flag.enabled ? 'Enabled' : 'Disabled'}
                          </span>
                        </td>
                        <td style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
                          {new Date(flag.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}
