import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

export async function fetchDatabases() {
  const res = await api.get('/databases');
  return res.data;
}

export async function fetchCollections(dbName) {
  const res = await api.get(`/databases/${dbName}/collections`);
  return res.data;
}

export async function executeQuery({ mode, database, query }) {
  const res = await api.post('/query/execute', { mode, database, query });
  return res.data;
}

export default api;
