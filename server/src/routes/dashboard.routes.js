// Routes for authenticated dashboard summaries.
const express = require('express');
const auth = require('../middleware/auth');
const controller = require('../controllers/dashboard.controller');

const router = express.Router();

router.get('/stats', auth, controller.getStats);

module.exports = router;
