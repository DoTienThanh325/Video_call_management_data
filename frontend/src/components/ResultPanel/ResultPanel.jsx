import { useState, useMemo } from 'react';
import { LayoutList, Code2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ArrowUpDown } from 'lucide-react';
import { syntaxHighlight, extractTableColumns } from '../../utils/helpers';

/* ── JSON Fallback View ─────────────────────────────── */
function JsonView({ data }) {
  const highlighted = syntaxHighlight(JSON.stringify(data, null, 2));
  return (
    <pre
      className="json-output fade-in"
      dangerouslySetInnerHTML={{ __html: highlighted }}
    />
  );
}

/* ── Cell Renderer ──────────────────────────────────── */
function CellValue({ value }) {
  if (value === null || value === undefined)
    return <span className="cell-null">null</span>;
  if (typeof value === 'boolean')
    return <span className={`cell-bool ${value ? 'true' : 'false'}`}>{String(value)}</span>;
  if (typeof value === 'number')
    return <span className="cell-number">{value.toLocaleString()}</span>;
  if (typeof value === 'object') {
    const str = JSON.stringify(value);
    return (
      <span className="cell-object" title={str}>
        {str.length > 60 ? str.slice(0, 60) + '…' : str}
      </span>
    );
  }
  const str = String(value);
  return (
    <span className="cell-string" title={str.length > 80 ? str : undefined}>
      {str.length > 80 ? str.slice(0, 80) + '…' : str}
    </span>
  );
}

/* ── Table View ─────────────────────────────────────── */
const PAGE_SIZES = [10, 25, 50, 100];

function TableView({ data }) {
  const columns = useMemo(() => extractTableColumns(data), [data]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);
  const [sortCol, setSortCol] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [selectedRow, setSelectedRow] = useState(null);

  const sorted = useMemo(() => {
    if (!sortCol) return data;
    return [...data].sort((a, b) => {
      const va = a[sortCol] ?? '';
      const vb = b[sortCol] ?? '';
      const cmp = String(va).localeCompare(String(vb), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data, sortCol, sortDir]);

  const totalPages = Math.ceil(sorted.length / pageSize);
  const pageData = sorted.slice(page * pageSize, (page + 1) * pageSize);

  const handleSort = (col) => {
    if (sortCol === col) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortCol(col);
      setSortDir('asc');
    }
    setPage(0);
  };

  if (columns.length === 0) return <JsonView data={data} />;

  return (
    <div className="table-container fade-in">
      {/* Table */}
      <div className="table-scroll-wrapper">
        <table className="result-table">
          <thead>
            <tr>
              <th className="col-index">#</th>
              {columns.map(col => (
                <th
                  key={col}
                  className={`col-sortable ${sortCol === col ? 'sorted' : ''}`}
                  onClick={() => handleSort(col)}
                  title={`Sắp xếp theo ${col}`}
                >
                  <div className="th-content">
                    <span className="col-name">{col}</span>
                    <ArrowUpDown
                      className={`sort-icon ${sortCol === col ? (sortDir === 'asc' ? 'asc' : 'desc') : ''}`}
                    />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.map((row, i) => {
              const globalIdx = page * pageSize + i;
              return (
                <tr
                  key={globalIdx}
                  className={selectedRow === globalIdx ? 'row-selected' : ''}
                  onClick={() => setSelectedRow(selectedRow === globalIdx ? null : globalIdx)}
                >
                  <td className="col-index-cell">{globalIdx + 1}</td>
                  {columns.map(col => (
                    <td key={col}>
                      <CellValue value={row[col]} />
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="table-pagination">
        <div className="pagination-left">
          <span className="pagination-info">
            Hiển thị{' '}
            <strong>{page * pageSize + 1}</strong>–
            <strong>{Math.min((page + 1) * pageSize, sorted.length)}</strong>
            {' '}trong <strong>{sorted.length}</strong> bản ghi
          </span>
        </div>

        <div className="pagination-center">
          <button
            className="page-btn"
            onClick={() => setPage(0)}
            disabled={page === 0}
            title="Trang đầu"
          >
            <ChevronsLeft />
          </button>
          <button
            className="page-btn"
            onClick={() => setPage(p => p - 1)}
            disabled={page === 0}
            title="Trang trước"
          >
            <ChevronLeft />
          </button>

          {/* Page numbers */}
          <div className="page-numbers">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let p;
              if (totalPages <= 5) {
                p = i;
              } else if (page < 3) {
                p = i;
              } else if (page > totalPages - 4) {
                p = totalPages - 5 + i;
              } else {
                p = page - 2 + i;
              }
              return (
                <button
                  key={p}
                  className={`page-number ${page === p ? 'active' : ''}`}
                  onClick={() => setPage(p)}
                >
                  {p + 1}
                </button>
              );
            })}
          </div>

          <button
            className="page-btn"
            onClick={() => setPage(p => p + 1)}
            disabled={page >= totalPages - 1}
            title="Trang sau"
          >
            <ChevronRight />
          </button>
          <button
            className="page-btn"
            onClick={() => setPage(totalPages - 1)}
            disabled={page >= totalPages - 1}
            title="Trang cuối"
          >
            <ChevronsRight />
          </button>
        </div>

        <div className="pagination-right">
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Mỗi trang:</span>
          <select
            className="page-size-select"
            value={pageSize}
            onChange={e => { setPageSize(Number(e.target.value)); setPage(0); }}
          >
            {PAGE_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
    </div>
  );
}

/* ── Main Result Panel ──────────────────────────────── */
export default function ResultPanel({ result, loading, error, modeConfig }) {
  // Default to table view
  const [view, setView] = useState('table');

  const hasData = result?.data && result.data.length > 0;

  return (
    <div className="result-section">
      {/* ── Result Header ── */}
      <div className="result-header">
        <div className="result-label">
          <span>📊</span>
          Kết Quả
          {result && (
            <span className="result-count-badge">
              {result.count} bản ghi
            </span>
          )}
        </div>

        <div className="result-stats">
          {result && (
            <>
              <div className="stat-item">
                <span>⏱</span>
                <span className="stat-value">{result.executionTime}</span>
              </div>
              {result.total !== undefined && result.total !== result.count && (
                <div className="stat-item">
                  <span>Tổng:</span>
                  <span className="stat-value">{result.total}</span>
                </div>
              )}
              <div className="stat-item stat-success">
                <span>✓</span>
                <span>Thành công</span>
              </div>
            </>
          )}
          {error && (
            <div className="stat-item stat-error">
              <span>✕</span>
              <span>Có lỗi</span>
            </div>
          )}

          {/* View Toggle — only show when there's data */}
          {hasData && (
            <div className="view-toggle">
              <button
                className={`view-toggle-btn ${view === 'table' ? 'active' : ''}`}
                onClick={() => setView('table')}
                title="Xem dạng bảng"
              >
                <LayoutList />
                Bảng
              </button>
              <button
                className={`view-toggle-btn ${view === 'json' ? 'active' : ''}`}
                onClick={() => setView('json')}
                title="Xem dạng JSON"
              >
                <Code2 />
                JSON
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Result Body ── */}
      <div className="result-body">

        {/* Loading */}
        {loading && (
          <div className="result-loading">
            <div className="spinner" />
            <span className="loading-text pulse">Đang thực thi query...</span>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="result-error fade-in">
            <span className="result-error-icon">⚠️</span>
            <div className="result-error-content">
              <div className="result-error-title">{error.title}</div>
              <div className="result-error-msg">{error.message}</div>
            </div>
          </div>
        )}

        {/* Success Result */}
        {!loading && !error && result && (
          <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            {/* Message banner (insert/update/delete) */}
            {result.message && (
              <div className="result-message fade-in">
                <span>✅</span>
                {result.message}
              </div>
            )}

            {hasData ? (
              view === 'table'
                ? <TableView data={result.data} />
                : <JsonView data={result.data} />
            ) : (
              <div className="result-empty" style={{ height: 'auto', paddingTop: 40 }}>
                <span className="result-empty-icon">📭</span>
                <span className="result-empty-text">Không có document nào được trả về</span>
              </div>
            )}
          </div>
        )}

        {/* Empty initial state */}
        {!loading && !error && !result && (
          <div className="result-empty">
            <span className="result-empty-icon">🗄️</span>
            <span className="result-empty-text">Chưa có kết quả</span>
            <span className="result-empty-sub">Nhập query và nhấn Ctrl+Enter hoặc nút Chạy Query</span>
          </div>
        )}
      </div>
    </div>
  );
}
