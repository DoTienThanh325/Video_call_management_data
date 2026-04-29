const express = require('express');
const router = express.Router();
const { executeQueryController, getDatabases, getCollections } = require('../controllers/queryController');

router.post('/query/execute', executeQueryController);
router.get('/databases', getDatabases);
router.get('/databases/:dbName/collections', getCollections);

module.exports = router;
