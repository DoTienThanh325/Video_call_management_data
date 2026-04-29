import { MODES } from '../../utils/modes';

export default function ModeSelector({ mode, onChange }) {
  return (
    <div className="mode-bar">
      {MODES.map((m) => (
        <button
          key={m.id}
          id={`mode-btn-${m.id.toLowerCase()}`}
          className={`mode-btn ${mode === m.id ? 'active' : ''}`}
          data-mode={m.id}
          onClick={() => onChange(m.id)}
          title={`Chế độ ${m.label}: ${m.ops.join(', ')}`}
        >
          <span className="mode-btn-icon">{m.icon}</span>
          <span>{m.label}</span>
          <span className="mode-btn-badge">{m.ops.length} ops</span>
        </button>
      ))}
    </div>
  );
}
