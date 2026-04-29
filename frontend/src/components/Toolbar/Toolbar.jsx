import { Play, Trash2, Copy, Download, FileJson, RotateCcw } from 'lucide-react';

export default function Toolbar({ onRun, onClear, onCopy, onExportJSON, onExportCSV, loading, modeConfig, hasResult }) {
  return (
    <div className="toolbar" style={{ '--mode-accent': modeConfig?.color }}>
      <button
        id="btn-run-query"
        className="btn btn-run"
        onClick={onRun}
        disabled={loading}
        title="Chạy query (Ctrl+Enter)"
      >
        {loading ? (
          <>
            <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} />
            Đang chạy...
          </>
        ) : (
          <>
            <Play fill="currentColor" />
            Chạy Query
          </>
        )}
      </button>

      <div className="toolbar-sep" />

      <button
        className="btn btn-secondary"
        onClick={onCopy}
        title="Sao chép query"
      >
        <Copy />
        Sao chép
      </button>

      <button
        className="btn btn-danger"
        onClick={onClear}
        title="Xóa editor"
      >
        <RotateCcw />
        Làm mới
      </button>

      {hasResult && (
        <>
          <div className="toolbar-sep" />
          <button
            className="btn btn-secondary"
            onClick={onExportJSON}
            title="Xuất JSON"
          >
            <FileJson />
            JSON
          </button>
          <button
            className="btn btn-secondary"
            onClick={onExportCSV}
            title="Xuất CSV"
          >
            <Download />
            CSV
          </button>
        </>
      )}

      <div className="toolbar-right">
        <span className="shortcut-hint">Ctrl + Enter</span>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>để chạy</span>
      </div>
    </div>
  );
}
