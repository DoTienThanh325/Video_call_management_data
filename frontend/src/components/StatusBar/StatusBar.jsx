export default function StatusBar({ mode, modeConfig, connected, selectedDb, result, execTime }) {
  const now = new Date().toLocaleTimeString('vi-VN');

  return (
    <div className="status-bar">
      <div className="status-item active">
        <span style={{ color: modeConfig?.color }}>{modeConfig?.icon}</span>
        <span style={{ color: modeConfig?.color, fontWeight: 600 }}>{mode}</span>
      </div>

      <div className="status-sep" />

      <div className="status-item">
        <span className={`connection-dot ${connected ? 'connected' : 'error'}`}
          style={{ width: 6, height: 6, borderRadius: '50%', background: connected ? 'var(--success)' : 'var(--error)', display: 'inline-block' }}
        />
        {connected ? 'Đã kết nối' : 'Mất kết nối'}
      </div>

      {selectedDb && (
        <>
          <div className="status-sep" />
          <div className="status-item active">🗄 {selectedDb}</div>
        </>
      )}

      {result && (
        <>
          <div className="status-sep" />
          <div className="status-item" style={{ color: 'var(--success)' }}>
            ✓ {result.count} documents
          </div>
        </>
      )}

      <div className="status-right">
        {execTime && (
          <div className="status-item active">⏱ {execTime}ms</div>
        )}
        <div className="status-sep" />
        <div className="status-item">MongoDB Query Interface</div>
        <div className="status-sep" />
        <div className="status-item">{now}</div>
      </div>
    </div>
  );
}
