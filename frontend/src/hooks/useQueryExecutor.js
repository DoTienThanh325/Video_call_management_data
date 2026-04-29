import { useState, useEffect, useCallback, useRef } from 'react';
import { fetchDatabases, fetchCollections, executeQuery } from '../utils/api';

export function useQueryExecutor() {
  const [databases, setDatabases]       = useState([]);
  const [collections, setCollections]   = useState([]);
  const [selectedDb, setSelectedDb]     = useState('');
  const [mode, setMode]                 = useState('SELECT');
  const [query, setQuery]               = useState('db.collection.find({})');
  const [result, setResult]             = useState(null);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState(null);
  const [connected, setConnected]       = useState(false);
  const [execTime, setExecTime]         = useState(null);

  const abortRef = useRef(null);

  // Load databases on mount
  useEffect(() => {
    loadDatabases();
  }, []);

  // Load collections when db changes
  useEffect(() => {
    if (selectedDb) loadCollections(selectedDb);
    else setCollections([]);
  }, [selectedDb]);

  const loadDatabases = useCallback(async () => {
    try {
      const data = await fetchDatabases();
      setDatabases(data.data || []);
      if (data.data?.length > 0 && !selectedDb) {
        setSelectedDb(data.data[0]);
      }
      setConnected(true);
    } catch (e) {
      setConnected(false);
    }
  }, [selectedDb]);

  const loadCollections = useCallback(async (db) => {
    try {
      const data = await fetchCollections(db);
      setCollections(data.data || []);
    } catch (e) {
      setCollections([]);
    }
  }, []);

  const runQuery = useCallback(async () => {
    if (!query.trim() || !selectedDb) return;
    setLoading(true);
    setError(null);
    setResult(null);

    const start = Date.now();
    try {
      const data = await executeQuery({ mode, database: selectedDb, query });
      setExecTime(Date.now() - start);
      if (data.success) {
        setResult(data);
      } else {
        setError({ title: data.error || 'Lỗi', message: data.message });
      }
    } catch (e) {
      setExecTime(Date.now() - start);
      const errData = e.response?.data;
      setError({
        title: errData?.error || 'Lỗi kết nối',
        message: errData?.message || e.message,
      });
    } finally {
      setLoading(false);
    }
  }, [mode, selectedDb, query]);

  const clearResult = useCallback(() => {
    setResult(null);
    setError(null);
    setExecTime(null);
  }, []);

  return {
    databases, collections, selectedDb, setSelectedDb,
    mode, setMode,
    query, setQuery,
    result, loading, error,
    connected, execTime,
    runQuery, clearResult,
    loadDatabases,
  };
}
