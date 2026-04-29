const { validateQuery } = require('../utils/queryValidator');
const { parseQueryString } = require('../utils/parseQuery');
const { executeQuery, listDatabases, listCollections } = require('../services/mongoService');

/**
 * POST /api/query/execute
 */
async function executeQueryController(req, res) {
  const { mode, database, query } = req.body;

  if (!mode || !database || !query) {
    return res.status(400).json({
      success: false,
      error: 'MISSING_FIELDS',
      message: 'Thiếu thông tin: mode, database, hoặc query.',
    });
  }

  // 1. Validate query type against mode
  const validation = validateQuery(query, mode);
  if (!validation.valid) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_QUERY_TYPE',
      message: validation.message,
    });
  }

  // 2. Parse query string
  let parsed;
  try {
    parsed = parseQueryString(query);
  } catch (err) {
    return res.status(400).json({
      success: false,
      error: 'PARSE_ERROR',
      message: err.message,
    });
  }

  // 3. Execute query
  const startTime = Date.now();
  try {
    const result = await executeQuery({
      dbName: database,
      collection: parsed.collection,
      operation: parsed.operation,
      args: parsed.args,
    });

    const executionTime = Date.now() - startTime;

    return res.json({
      success: true,
      mode,
      operation: parsed.operation,
      collection: parsed.collection,
      executionTime: `${executionTime}ms`,
      count: result.count,
      total: result.total,
      message: result.message || null,
      data: result.data,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: 'EXECUTION_ERROR',
      message: err.message,
    });
  }
}

/**
 * GET /api/databases
 */
async function getDatabases(req, res) {
  try {
    const databases = await listDatabases();
    res.json({ success: true, data: databases });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

/**
 * GET /api/databases/:dbName/collections
 */
async function getCollections(req, res) {
  try {
    const collections = await listCollections(req.params.dbName);
    res.json({ success: true, data: collections });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
}

module.exports = { executeQueryController, getDatabases, getCollections };
