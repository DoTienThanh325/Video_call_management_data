/**
 * Parses a MongoDB shell-style query string into its components.
 * Supports: db.<collection>.<operation>(<filter>, <options>)
 */
function parseQueryString(queryString) {
  const trimmed = queryString.trim().replace(/;\s*$/, ''); // Remove trailing semicolon

  // Match: db.collection.operation(args)
  const match = trimmed.match(/^db\.(\w+)\.(\w+)\s*\(([\s\S]*)\)\s*$/);
  if (!match) {
    throw new Error('Định dạng query không hợp lệ. Hãy dùng: db.<collection>.<operation>(...)');
  }

  const collection = match[1];
  const operation = match[2];
  const argsString = match[3].trim();

  // Parse arguments - convert JS object notation to valid JSON
  let args = [];
  if (argsString) {
    args = parseArgs(argsString, operation);
  }

  return { collection, operation, args };
}

/**
 * Parses the argument string for different operations.
 */
function parseArgs(argsString, operation) {
  if (!argsString.trim()) return [];

  try {
    // Use Function constructor to safely evaluate MongoDB-style JS objects
    // This handles $gt, $lt, new Date(), etc.
    const evaluated = new Function(`
      const ISODate = (d) => new Date(d);
      const ObjectId = (id) => id;
      return [${argsString}];
    `)();
    return evaluated;
  } catch (e) {
    throw new Error(`Không thể parse arguments: ${e.message}`);
  }
}

module.exports = { parseQueryString };
