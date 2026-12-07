// Routes for authenticated user directory searches.
const express = require('express');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const validator = require('../validators/user.validator');
const controller = require('../controllers/user.controller');

const router = express.Router();

router.get('/search', auth, validator.search, validate, controller.searchUsers);

module.exports = router;
