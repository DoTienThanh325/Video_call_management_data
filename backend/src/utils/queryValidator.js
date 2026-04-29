const ALLOWED_OPERATIONS = {
  SELECT: ['find', 'findOne', 'aggregate', 'countDocuments', 'distinct', 'count'],
  INSERT: ['insertOne', 'insertMany'],
  UPDATE: ['updateOne', 'updateMany', 'replaceOne', 'findOneAndUpdate'],
  DELETE: ['deleteOne', 'deleteMany', 'findOneAndDelete'],
};

const BLOCKED_OPERATIONS = [
  'drop', 'dropDatabase', 'dropCollection', 'dropIndex',
  'eval', 'mapReduce', 'createUser', 'dropUser',
  'shutdown', 'copyDatabase', 'createCollection',
];

/**
 * Extracts the MongoDB operation from a query string.
 * Supports format: db.collection.operation(...) or collection.operation(...)
 */
function extractOperation(queryString) {
  const trimmed = queryString.trim();
  // Match: db.<collection>.<operation>( or <collection>.<operation>(
  const match = trimmed.match(/(?:db\.\w+\.|^\w+\.)(\w+)\s*\(/);
  if (match) return match[1];
  return null;
}

/**
 * Extracts the collection name from a query string.
 */
function extractCollection(queryString) {
  const trimmed = queryString.trim();
  const match = trimmed.match(/db\.(\w+)\./);
  if (match) return match[1];
  return null;
}

/**
 * Validates query string against the selected mode.
 */
function validateQuery(queryString, mode) {
  if (!queryString || !queryString.trim()) {
    return { valid: false, message: 'Query không được để trống.' };
  }

  const operation = extractOperation(queryString);

  if (!operation) {
    return {
      valid: false,
      message: 'Không nhận diện được câu query. Định dạng hợp lệ: db.<collection>.<operation>(...)',
    };
  }

  // Check blocked operations
  if (BLOCKED_OPERATIONS.includes(operation)) {
    return {
      valid: false,
      message: `Lệnh "${operation}()" bị cấm vì lý do bảo mật.`,
    };
  }

  // Check allowed operations for the mode
  const allowedOps = ALLOWED_OPERATIONS[mode];
  if (!allowedOps) {
    return { valid: false, message: `Chế độ "${mode}" không hợp lệ.` };
  }

  if (!allowedOps.includes(operation)) {
    return {
      valid: false,
      message: `Chế độ ${mode} chỉ cho phép: ${allowedOps.map(op => `${op}()`).join(', ')}. Bạn đang dùng "${operation}()".`,
    };
  }

  return { valid: true, operation, collection: extractCollection(queryString) };
}

module.exports = { validateQuery, extractOperation, extractCollection, ALLOWED_OPERATIONS };
