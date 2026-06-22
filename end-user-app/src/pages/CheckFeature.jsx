import { useState } from 'react';
import client from '../api/client';

const IDLE = 'idle';
const LOADING = 'loading';
const DONE = 'done';
const ERROR = 'error';

export default function CheckFeature() {
  const [form, setForm] = useState({ organizationId: '', featureKey: '' });
  const [status, setStatus] = useState(IDLE);
  const [enabled, setEnabled] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(LOADING);
    setErrorMsg('');
    try {
      const { data } = await client.post('/feature-check', form);
      setEnabled(data.enabled);
      setStatus(DONE);
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (apiErrors?.length) {
        setErrorMsg(apiErrors.map((e) => e.message).join(', '));
      } else {
        setErrorMsg(err.response?.data?.message || 'Check failed. Please verify the Organization ID and feature key.');
      }
      setStatus(ERROR);
    }
  };

  const handleReset = () => {
    setStatus(IDLE);
    setEnabled(null);
    setErrorMsg('');
  };

  return (
    <div className="card">
      <h1>Feature Check</h1>
      <p className="subtitle">Check whether a feature flag is enabled for your organization.</p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="organizationId">Organization ID</label>
          <input
            id="organizationId"
            name="organizationId"
            type="text"
            value={form.organizationId}
            onChange={handleChange}
            placeholder="Paste your Organization ID"
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="featureKey">Feature Key</label>
          <input
            id="featureKey"
            name="featureKey"
            type="text"
            value={form.featureKey}
            onChange={handleChange}
            placeholder="e.g. new_checkout_flow"
            required
          />
        </div>
        <button className="btn btn-primary" type="submit" disabled={status === LOADING}>
          {status === LOADING ? 'Checking…' : 'Check Feature'}
        </button>
      </form>

      {status === DONE && (
        <div className={`result ${enabled ? 'result-enabled' : 'result-disabled'}`}>
          <div className="result-icon">{enabled ? '✓' : '✗'}</div>
          <div className="result-label">{enabled ? 'Enabled' : 'Disabled'}</div>
          <div className="result-key">{form.featureKey}</div>
          <button
            onClick={handleReset}
            style={{
              marginTop: '1rem',
              background: 'none',
              border: 'none',
              color: 'var(--muted)',
              cursor: 'pointer',
              fontSize: '0.875rem',
              textDecoration: 'underline',
            }}
          >
            Check another
          </button>
        </div>
      )}

      {status === ERROR && (
        <div className="alert-error">
          {errorMsg}
          <button
            onClick={handleReset}
            style={{
              display: 'block',
              marginTop: '0.5rem',
              background: 'none',
              border: 'none',
              color: 'var(--danger)',
              cursor: 'pointer',
              fontSize: '0.8125rem',
              textDecoration: 'underline',
              padding: 0,
            }}
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
