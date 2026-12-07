// Validates task creation, updates, and task list filters.
const { body, param, query } = require('express-validator');
const { TASK_STATUSES, PRIORITIES } = require('../utils/constants');

exports.create = [
  param('handoverId').isMongoId().withMessage('Handover ID is invalid.'),
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Task title is required.'),
  body('description').optional({ checkFalsy: true }).trim().isLength({ max: 2000 })
    .withMessage('Description must be 2000 characters or fewer.'),
  body('assignedTo').optional({ checkFalsy: true }).isMongoId().withMessage('Assignee ID is invalid.'),
  body('priority').optional().isIn(PRIORITIES).withMessage('Task priority is invalid.'),
  body('status').optional().isIn(TASK_STATUSES).withMessage('Task status is invalid.'),
  body('deadline').optional({ checkFalsy: true }).isISO8601().toDate()
    .withMessage('Task deadline is invalid.'),
  body('instructions').optional({ checkFalsy: true }).trim().isLength({ max: 5000 })
    .withMessage('Instructions must be 5000 characters or fewer.'),
];

exports.update = [
  param('id').isMongoId().withMessage('Task ID is invalid.'),
  body('title').optional().trim().isLength({ min: 1, max: 200 })
    .withMessage('Task title must be 1–200 characters.'),
  body('description').optional({ checkFalsy: true }).trim().isLength({ max: 2000 })
    .withMessage('Description must be 2000 characters or fewer.'),
  body('assignedTo').optional({ checkFalsy: true }).isMongoId().withMessage('Assignee ID is invalid.'),
  body('priority').optional().isIn(PRIORITIES).withMessage('Task priority is invalid.'),
  body('status').optional().isIn(TASK_STATUSES).withMessage('Task status is invalid.'),
  body('deadline').optional({ checkFalsy: true }).isISO8601().toDate()
    .withMessage('Task deadline is invalid.'),
  body('instructions').optional({ checkFalsy: true }).trim().isLength({ max: 5000 })
    .withMessage('Instructions must be 5000 characters or fewer.'),
];

exports.id = [param('id').isMongoId().withMessage('Task ID is invalid.')];
exports.list = [
  param('handoverId').isMongoId().withMessage('Handover ID is invalid.'),
  query('status').optional().isIn(TASK_STATUSES).withMessage('Task status is invalid.'),
  query('priority').optional().isIn(PRIORITIES).withMessage('Task priority is invalid.'),
];
exports.my = [
  query('status').optional().isIn(TASK_STATUSES).withMessage('Task status is invalid.'),
  query('overdue').optional().isBoolean().withMessage('Overdue filter must be true or false.'),
];
