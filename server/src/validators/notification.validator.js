// Validates notification pagination and mutation identifiers.
const { param, query } = require('express-validator');

exports.list = [
  query('unread').optional().isIn(['true', 'false']).withMessage('Unread filter must be true or false.'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer.'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50.'),
];

exports.id = [param('id').isMongoId().withMessage('Notification ID is invalid.')];
