const { MongoClient } = require('mongodb');
require('dotenv').config();

let client = null;

async function getClient() {
  if (!client || !client.topology?.isConnected()) {
    client = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017', {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: parseInt(process.env.QUERY_TIMEOUT) || 10000,
    });
    await client.connect();
  }
  return client;
}

async function listDatabases() {
  const c = await getClient();
  const adminDb = c.db('admin');
  const result = await adminDb.command({ listDatabases: 1 });
  return result.databases
    .map(db => db.name)
    .filter(name => !['admin', 'local', 'config'].includes(name));
}

async function listCollections(dbName) {
  const c = await getClient();
  const db = c.db(dbName);
  const cols = await db.listCollections().toArray();
  return cols.map(col => col.name).sort();
}

async function executeQuery({ dbName, collection, operation, args }) {
  const c = await getClient();
  const db = c.db(dbName);
  const col = db.collection(collection);
  const maxResults = parseInt(process.env.MAX_RESULTS) || 500;

  switch (operation) {
    // ─── SELECT ────────────────────────────────────────────────
    case 'find': {
      const [filter = {}, projection = {}] = args;
      const cursor = col.find(filter, { projection });
      const data = await cursor.limit(maxResults).toArray();
      const total = await col.countDocuments(filter);
      return { data, count: data.length, total };
    }
    case 'findOne': {
      const [filter = {}, options = {}] = args;
      const data = await col.findOne(filter, options);
      return { data: data ? [data] : [], count: data ? 1 : 0, total: data ? 1 : 0 };
    }
    case 'aggregate': {
      const [pipeline = []] = args;
      const data = await col.aggregate(pipeline).limit(maxResults).toArray();
      return { data, count: data.length, total: data.length };
    }
    case 'countDocuments':
    case 'count': {
      const [filter = {}] = args;
      const total = await col.countDocuments(filter);
      return { data: [{ count: total }], count: 1, total };
    }
    case 'distinct': {
      const [field, filter = {}] = args;
      const data = await col.distinct(field, filter);
      return { data: data.map(v => ({ value: v })), count: data.length, total: data.length };
    }

    // ─── INSERT ────────────────────────────────────────────────
    case 'insertOne': {
      const [document = {}] = args;
      const result = await col.insertOne(document);
      return {
        data: [{ insertedId: result.insertedId, acknowledged: result.acknowledged }],
        count: 1,
        total: 1,
        message: `Đã thêm 1 document. ID: ${result.insertedId}`,
      };
    }
    case 'insertMany': {
      const [documents = []] = args;
      const result = await col.insertMany(documents);
      return {
        data: Object.values(result.insertedIds).map(id => ({ insertedId: id })),
        count: result.insertedCount,
        total: result.insertedCount,
        message: `Đã thêm ${result.insertedCount} documents.`,
      };
    }

    // ─── UPDATE ────────────────────────────────────────────────
    case 'updateOne': {
      const [filter = {}, update = {}, options = {}] = args;
      const result = await col.updateOne(filter, update, options);
      return {
        data: [{
          matchedCount: result.matchedCount,
          modifiedCount: result.modifiedCount,
          upsertedId: result.upsertedId,
        }],
        count: result.modifiedCount,
        total: result.matchedCount,
        message: `Matched: ${result.matchedCount}, Modified: ${result.modifiedCount}`,
      };
    }
    case 'updateMany': {
      const [filter = {}, update = {}, options = {}] = args;
      const result = await col.updateMany(filter, update, options);
      return {
        data: [{
          matchedCount: result.matchedCount,
          modifiedCount: result.modifiedCount,
        }],
        count: result.modifiedCount,
        total: result.matchedCount,
        message: `Matched: ${result.matchedCount}, Modified: ${result.modifiedCount}`,
      };
    }
    case 'replaceOne': {
      const [filter = {}, replacement = {}, options = {}] = args;
      const result = await col.replaceOne(filter, replacement, options);
      return {
        data: [{
          matchedCount: result.matchedCount,
          modifiedCount: result.modifiedCount,
        }],
        count: result.modifiedCount,
        total: result.matchedCount,
        message: `Matched: ${result.matchedCount}, Modified: ${result.modifiedCount}`,
      };
    }
    case 'findOneAndUpdate': {
      const [filter = {}, update = {}, options = { returnDocument: 'after' }] = args;
      const result = await col.findOneAndUpdate(filter, update, options);
      return {
        data: result ? [result] : [],
        count: result ? 1 : 0,
        total: result ? 1 : 0,
        message: result ? 'Document cập nhật thành công.' : 'Không tìm thấy document.',
      };
    }

    // ─── DELETE ────────────────────────────────────────────────
    case 'deleteOne': {
      const [filter = {}] = args;
      const result = await col.deleteOne(filter);
      return {
        data: [{ deletedCount: result.deletedCount, acknowledged: result.acknowledged }],
        count: result.deletedCount,
        total: result.deletedCount,
        message: `Đã xóa ${result.deletedCount} document.`,
      };
    }
    case 'deleteMany': {
      const [filter = {}] = args;
      const result = await col.deleteMany(filter);
      return {
        data: [{ deletedCount: result.deletedCount, acknowledged: result.acknowledged }],
        count: result.deletedCount,
        total: result.deletedCount,
        message: `Đã xóa ${result.deletedCount} documents.`,
      };
    }
    case 'findOneAndDelete': {
      const [filter = {}, options = {}] = args;
      const result = await col.findOneAndDelete(filter, options);
      return {
        data: result ? [result] : [],
        count: result ? 1 : 0,
        total: result ? 1 : 0,
        message: result ? 'Document đã bị xóa.' : 'Không tìm thấy document.',
      };
    }

    default:
      throw new Error(`Operation "${operation}" không được hỗ trợ.`);
  }
}

module.exports = { getClient, listDatabases, listCollections, executeQuery };
