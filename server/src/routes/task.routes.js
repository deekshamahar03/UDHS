// Routes for the current user's tasks and task updates/deletion.
const express = require('express');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const validator = require('../validators/task.validator');
const controller = require('../controllers/task.controller');

const router = express.Router();

router.use(auth);
router.get('/my', validator.my, validate, controller.listMyTasks);
router.put('/:id', validator.update, validate, controller.updateTask);
router.delete('/:id', validator.id, validate, controller.deleteTask);

module.exports = router;
