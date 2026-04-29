export const MODES = [
  {
    id: 'SELECT',
    label: 'Find',
    icon: '🔍',
    color: '#3b82f6',
    glow: 'rgba(59,130,246,0.15)',
    ops: ['find()', 'findOne()', 'aggregate()', 'countDocuments()', 'distinct()'],
    templates: [
      { label: 'find all', query: 'db.{col}.find({})' },
      { label: 'find filter', query: 'db.{col}.find({ field: "value" })' },
      { label: 'find one', query: 'db.{col}.findOne({ _id: "id" })' },
      { label: 'aggregate', query: 'db.{col}.aggregate([{ $group: { _id: "$field", count: { $sum: 1 } } }])' },
      { label: 'count', query: 'db.{col}.countDocuments({})' },
      { label: 'distinct', query: 'db.{col}.distinct("field")' },
    ],
  },
  {
    id: 'INSERT',
    label: 'Insert',
    icon: '➕',
    color: '#22c55e',
    glow: 'rgba(34,197,94,0.15)',
    ops: ['insertOne()', 'insertMany()'],
    templates: [
      { label: 'insertOne', query: 'db.{col}.insertOne({ field: "value" })' },
      { label: 'insertMany', query: 'db.{col}.insertMany([{ field: "v1" }, { field: "v2" }])' },
    ],
  },
  {
    id: 'UPDATE',
    label: 'Update',
    icon: '✏️',
    color: '#f59e0b',
    glow: 'rgba(245,158,11,0.15)',
    ops: ['updateOne()', 'updateMany()', 'replaceOne()', 'findOneAndUpdate()'],
    templates: [
      { label: 'updateOne', query: 'db.{col}.updateOne({ field: "value" }, { $set: { field: "new" } })' },
      { label: 'updateMany', query: 'db.{col}.updateMany({ status: "old" }, { $set: { status: "new" } })' },
      { label: 'replaceOne', query: 'db.{col}.replaceOne({ _id: "id" }, { field: "value" })' },
      { label: 'increment', query: 'db.{col}.updateOne({ field: "v" }, { $inc: { counter: 1 } })' },
    ],
  },
  {
    id: 'DELETE',
    label: 'Delete',
    icon: '🗑️',
    color: '#ef4444',
    glow: 'rgba(239,68,68,0.15)',
    ops: ['deleteOne()', 'deleteMany()', 'findOneAndDelete()'],
    templates: [
      { label: 'deleteOne', query: 'db.{col}.deleteOne({ field: "value" })' },
      { label: 'deleteMany', query: 'db.{col}.deleteMany({ status: "inactive" })' },
      { label: 'findOneAndDelete', query: 'db.{col}.findOneAndDelete({ field: "value" })' },
    ],
  },
];

export const getModeConfig = (modeId) => MODES.find(m => m.id === modeId) || MODES[0];
