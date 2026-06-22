import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import FlagCard from '../components/FlagCard';
import client from '../api/client';

function EditModal({ flag, onClose, onSaved }) {
  const [featureKey, setFeatureKey] = useState(flag.featureKey);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await client.put(`/feature-flags/${flag._id}`, { featureKey });
      onSaved(data.data);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors?.length) {
        setError(apiErrors.map((e) => e.message).join(', '));
      } else {
        setError(err.response?.data?.message || 'Update failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Edit Feature Flag</h2>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="featureKey">Feature Key</label>
            <input
              id="featureKey"
              type="text"
              value={featureKey}
              onChange={(e) => setFeatureKey(e.target.value)}
              required
              minLength={2}
            />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Saving…' : 'Save Changes'}
            </button>
            <button className="btn btn-outline" type="button" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function FeatureFlags() {
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newKey, setNewKey] = useState('');
  const [creating, setCreating] = useState(false);
  const [editingFlag, setEditingFlag] = useState(null);

  const loadFlags = () => {
    return client.get('/feature-flags').then(({ data }) => setFlags(data.data));
  };

  useEffect(() => {
    loadFlags().finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      const { data } = await client.post('/feature-flags', { featureKey: newKey });
      setFlags([data.data, ...flags]);
      setNewKey('');
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors?.length) {
        setError(apiErrors.map((e) => e.message).join(', '));
      } else {
        setError(err.response?.data?.message || 'Failed to create flag.');
      }
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      const { data } = await client.patch(`/feature-flags/${id}/toggle`);
      setFlags(flags.map((f) => (f._id === id ? data.data : f)));
    } catch {
      setError('Failed to toggle flag.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this feature flag? This cannot be undone.')) return;
    try {
      await client.delete(`/feature-flags/${id}`);
      setFlags(flags.filter((f) => f._id !== id));
    } catch {
      setError('Failed to delete flag.');
    }
  };

  const handleEditSaved = (updated) => {
    setFlags(flags.map((f) => (f._id === updated._id ? updated : f)));
    setEditingFlag(null);
  };

  return (
    <>
      <Navbar />
      <div className="container" style={{ paddingTop: '2rem' }}>
        <div className="page-header">
          <h1>Feature Flags</h1>
        </div>

        {error && (
          <div className="alert alert-error" onClick={() => setError('')} style={{ cursor: 'pointer' }}>
            {error}
          </div>
        )}

        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>
            Create New Flag
          </h2>
          <form onSubmit={handleCreate} style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              type="text"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
              placeholder="e.g. new_checkout_flow"
              required
              minLength={2}
              style={{ flex: 1 }}
            />
            <button className="btn btn-primary" type="submit" disabled={creating}>
              {creating ? 'Creating…' : 'Create Flag'}
            </button>
          </form>
          <p style={{ marginTop: '0.5rem', fontSize: '0.8125rem', color: 'var(--muted)' }}>
            Use lowercase letters, digits, underscores, or hyphens.
          </p>
        </div>

        {loading ? (
          <p style={{ color: 'var(--muted)' }}>Loading…</p>
        ) : flags.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', color: 'var(--muted)' }}>
            No feature flags yet. Create your first one above.
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table>
              <thead>
                <tr>
                  <th>Feature Key</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {flags.map((flag) => (
                  <FlagCard
                    key={flag._id}
                    flag={flag}
                    onToggle={handleToggle}
                    onEdit={setEditingFlag}
                    onDelete={handleDelete}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editingFlag && (
        <EditModal
          flag={editingFlag}
          onClose={() => setEditingFlag(null)}
          onSaved={handleEditSaved}
        />
      )}
    </>
  );
}
