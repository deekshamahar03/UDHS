// Routes for handover creation, access, edits, and lifecycle transitions.
const express = require('express');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const validator = require('../validators/handover.validator');
const controller = require('../controllers/handover.controller');
const lifecycleController = require('../controllers/handoverLifecycle.controller');
const taskValidator = require('../validators/task.validator');
const taskController = require('../controllers/task.controller');

const router = express.Router();

router.use(auth);
router.get('/', validator.list, validate, controller.listHandovers);
router.post('/', validator.create, validate, controller.createHandover);
router.get('/:id/activities', validator.id, validate, controller.getHandoverActivities);
router.get('/:handoverId/tasks', taskValidator.list, validate, taskController.listHandoverTasks);
router.post('/:handoverId/tasks', taskValidator.create, validate, taskController.createTask);
router.post('/:id/submit', validator.id, validate, lifecycleController.submitHandover);
router.post('/:id/review', validator.review, validate, lifecycleController.reviewHandover);
router.post('/:id/complete', validator.id, validate, lifecycleController.completeHandover);
router.get('/:id/completeness', validator.id, validate, controller.getHandoverCompleteness);
router.get('/:id', validator.id, validate, controller.getHandover);
router.put('/:id', validator.update, validate, controller.updateHandover);
router.delete('/:id', validator.id, validate, controller.deleteHandover);

module.exports = router;
