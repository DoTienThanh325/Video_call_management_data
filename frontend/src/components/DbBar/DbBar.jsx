import { RefreshCw } from 'lucide-react';

export default function DbBar({ databases, collections, selectedDb, onDbChange, onRefresh, connected }) {
  return (
    <div className="db-bar">
      <span className="db-bar-label">Database</span>
      <select
        id="select-database"
        className="db-select"
        value={selectedDb}
        onChange={(e) => onDbChange(e.target.value)}
        title="Chọn database"
      >
        {databases.length === 0 && (
          <option value="">-- Chưa kết nối --</option>
        )}
        {databases.map(db => (
          <option key={db} value={db}>{db}</option>
        ))}
      </select>

      <div className="db-bar-sep" />

      <span className="db-bar-label">Collections</span>
      <span className="db-bar-uri" style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--text-secondary)' }}>
        {collections.length > 0
          ? collections.slice(0, 5).join(', ') + (collections.length > 5 ? ` +${collections.length - 5}` : '')
          : '—'}
      </span>

      <div className="db-bar-sep" />

      <button
        id="btn-refresh-db"
        className="btn-refresh"
        onClick={onRefresh}
        title="Làm mới danh sách databases"
      >
        <RefreshCw />
        Làm mới
      </button>

      <span className="db-bar-uri" style={{ marginLeft: 'auto' }}>
        mongodb://localhost:27017
      </span>
    </div>
  );
}
