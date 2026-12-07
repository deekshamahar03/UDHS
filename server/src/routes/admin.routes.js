// Restricts system-wide administrative endpoints to active administrators.
const express = require('express');
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const validator = require('../validators/admin.validator');
const controller = require('../controllers/admin.controller');
const handoverController = require('../controllers/handover.controller');

const router = express.Router();

router.use(auth, authorize('admin'));
router.get('/overview', controller.getOverview);
router.get('/users', validator.userList, validate, controller.listUsers);
router.post('/users', validator.createUser, validate, controller.createUser);
router.put('/users/:id', validator.updateUser, validate, controller.updateUser);
router.delete('/users/:id', validator.id, validate, controller.deleteUser);
router.get('/handovers', validator.handoverList, validate, controller.listHandovers);
router.delete('/handovers/:id', validator.id, validate, handoverController.deleteHandover);
router.get('/activities', validator.activityList, validate, controller.listActivities);

module.exports = router;
