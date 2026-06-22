import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import client from '../api/client';

export default function Organizations() {
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    client
      .get('/organizations')
      .then(({ data }) => setOrgs(data.data))
      .catch(() => setError('Failed to load organizations.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <div className="container" style={{ paddingTop: '2rem' }}>
        <div className="page-header">
          <h1>Organizations</h1>
          <Link to="/organizations/new" className="btn btn-primary">
            + New Organization
          </Link>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {loading ? (
          <p style={{ color: 'var(--muted)' }}>Loading…</p>
        ) : orgs.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--muted)' }}>
            <p>No organizations yet.</p>
            <Link to="/organizations/new" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              Create your first organization
            </Link>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>ID</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {orgs.map((org) => (
                  <tr key={org._id}>
                    <td style={{ fontWeight: 500 }}>{org.name}</td>
                    <td style={{ fontFamily: 'monospace', fontSize: '0.8125rem', color: 'var(--muted)' }}>
                      {org._id}
                    </td>
                    <td style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
                      {new Date(org.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
