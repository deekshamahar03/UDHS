// Routes for organization listing and admin/manager management.
const express = require('express');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const validator = require('../validators/organization.validator');
const controller = require('../controllers/organization.controller');

const router = express.Router();

router.get('/', auth, controller.listOrganizations);
router.post('/', auth, authorize('admin'), validator.create, validate, controller.createOrganization);
router.put('/:id', auth, validator.update, validate, controller.updateOrganization);

module.exports = router;
