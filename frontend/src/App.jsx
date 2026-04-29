import { useCallback } from 'react';
import { useQueryExecutor } from './hooks/useQueryExecutor';
import { getModeConfig } from './utils/modes';
import { downloadJSON, downloadCSV } from './utils/helpers';

import ModeSelector from './components/ModeSelector/ModeSelector';
import QueryEditor from './components/QueryEditor/QueryEditor';
import Toolbar from './components/Toolbar/Toolbar';
import ResultPanel from './components/ResultPanel/ResultPanel';
import DbBar from './components/DbBar/DbBar';
import TemplatePanel from './components/TemplatePanel/TemplatePanel';
import StatusBar from './components/StatusBar/StatusBar';

export default function App() {
  const {
    databases, collections, selectedDb, setSelectedDb,
    mode, setMode,
    query, setQuery,
    result, loading, error,
    connected, execTime,
    runQuery, clearResult,
    loadDatabases,
  } = useQueryExecutor();

  const modeConfig = getModeConfig(mode);

  const handleModeChange = useCallback((newMode) => {
    setMode(newMode);
    clearResult();
    // Set default query for new mode
    const cfg = getModeConfig(newMode);
    const col = collections?.[0] || 'collection';
    const defaultQuery = cfg.templates[0]?.query.replace(/{col}/g, col) || '';
    setQuery(defaultQuery);
  }, [collections, setMode, setQuery, clearResult]);

  const handleClear = useCallback(() => {
    clearResult();
    setQuery('');
  }, [clearResult, setQuery]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(query);
  }, [query]);

  const handleExportJSON = useCallback(() => {
    if (result?.data) downloadJSON(result.data, `query_result_${Date.now()}.json`);
  }, [result]);

  const handleExportCSV = useCallback(() => {
    if (result?.data) downloadCSV(result.data, `query_result_${Date.now()}.csv`);
  }, [result]);

  const handleTemplateSelect = useCallback((tplQuery) => {
    setQuery(tplQuery);
    clearResult();
  }, [setQuery, clearResult]);

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-brand">
          <div className="header-logo">🍃</div>
          <div>
            <div className="header-title">MongoDB Query Interface</div>
            <div className="header-subtitle">Thực thi truy vấn MongoDB trực tiếp</div>
          </div>
        </div>

        <div className="header-right">
          <div className="connection-badge">
            <span className={`connection-dot ${connected ? 'connected' : 'error'}`} />
            {connected ? `Đã kết nối · ${databases.length} DBs` : 'Chưa kết nối'}
          </div>
        </div>
      </header>

      {/* ── Database Bar ── */}
      <DbBar
        databases={databases}
        collections={collections}
        selectedDb={selectedDb}
        onDbChange={setSelectedDb}
        onRefresh={loadDatabases}
        connected={connected}
      />

      {/* ── Mode Selector ── */}
      <ModeSelector mode={mode} onChange={handleModeChange} />

      {/* ── Main Content ── */}
      <div className="main-content">
        {/* Editor Section */}
        <div className="editor-section">
          {/* Editor header */}
          <div className="editor-header">
            <div className="editor-label">
              <span
                className="editor-mode-dot"
                style={{ background: modeConfig.color, '--mode-accent': modeConfig.color }}
              />
              <span>QUERY EDITOR</span>
              <span style={{
                fontSize: 10,
                padding: '1px 8px',
                borderRadius: 99,
                background: modeConfig.glow,
                border: `1px solid ${modeConfig.color}40`,
                color: modeConfig.color,
                fontWeight: 600,
              }}>
                {modeConfig.ops.join('  ·  ')}
              </span>
            </div>
          </div>

          {/* Template chips */}
          <TemplatePanel
            modeConfig={modeConfig}
            onSelect={handleTemplateSelect}
            selectedDb={selectedDb}
            collections={collections}
          />

          {/* Monaco editor */}
          <QueryEditor
            value={query}
            onChange={setQuery}
            mode={mode}
            modeConfig={modeConfig}
          />
        </div>

        {/* Toolbar */}
        <Toolbar
          onRun={runQuery}
          onClear={handleClear}
          onCopy={handleCopy}
          onExportJSON={handleExportJSON}
          onExportCSV={handleExportCSV}
          loading={loading}
          modeConfig={modeConfig}
          hasResult={!!result?.data?.length}
        />

        {/* Result Panel */}
        <ResultPanel
          result={result}
          loading={loading}
          error={error}
          modeConfig={modeConfig}
        />
      </div>

      {/* ── Status Bar ── */}
      <StatusBar
        mode={mode}
        modeConfig={modeConfig}
        connected={connected}
        selectedDb={selectedDb}
        result={result}
        execTime={execTime}
      />
    </div>
  );
}
