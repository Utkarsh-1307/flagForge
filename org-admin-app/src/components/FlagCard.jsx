export default function FlagCard({ flag, onToggle, onEdit, onDelete }) {
  return (
    <tr>
      <td style={{ fontFamily: 'monospace', fontWeight: 500 }}>{flag.featureKey}</td>
      <td>
        <span className={`badge ${flag.enabled ? 'badge-enabled' : 'badge-disabled'}`}>
          {flag.enabled ? 'Enabled' : 'Disabled'}
        </span>
      </td>
      <td style={{ color: 'var(--muted)', fontSize: '0.875rem' }}>
        {new Date(flag.createdAt).toLocaleDateString()}
      </td>
      <td>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <label className="toggle-switch" title={flag.enabled ? 'Disable' : 'Enable'}>
            <input
              type="checkbox"
              checked={flag.enabled}
              onChange={() => onToggle(flag._id)}
            />
            <span className="toggle-slider" />
          </label>
          <button className="btn btn-outline btn-sm" onClick={() => onEdit(flag)}>
            Edit
          </button>
          <button className="btn btn-danger btn-sm" onClick={() => onDelete(flag._id)}>
            Delete
          </button>
        </div>
      </td>
    </tr>
  );
}
