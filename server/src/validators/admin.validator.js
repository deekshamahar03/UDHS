// Validates administrator-only account, handover, and activity filters.
const { body, param, query } = require('express-validator');
const { HANDOVER_STATUSES, ROLES } = require('../utils/constants');

const passwordRule = body('password')
  .isString()
  .withMessage('Password must be text.')
  .isLength({ min: 8, max: 128 })
  .withMessage('Password must be between 8 and 128 characters.')
  .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/)
  .withMessage('Password must include at least one letter and one number.');

const pageRules = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer.'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50.'),
];

exports.id = [param('id').isMongoId().withMessage('ID is invalid.')];

exports.userList = [
  ...pageRules,
  query('search').optional().trim().isLength({ max: 100 }).withMessage('Search must be 100 characters or fewer.'),
  query('role').optional().isIn(ROLES).withMessage('Role is invalid.'),
  query('isActive').optional().isIn(['true', 'false']).withMessage('isActive must be true or false.'),
];

exports.createUser = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'),
  body('email').trim().isEmail().withMessage('Enter a valid email address.').toLowerCase(),
  passwordRule,
  body('role').isIn(ROLES).withMessage('Role is invalid.'),
  body('organization').optional({ checkFalsy: true }).isMongoId().withMessage('Organization ID is invalid.'),
  body('department').optional({ checkFalsy: true }).trim().isLength({ max: 100 })
    .withMessage('Department must be 100 characters or fewer.'),
  body('designation').optional({ checkFalsy: true }).trim().isLength({ max: 100 })
    .withMessage('Designation must be 100 characters or fewer.'),
  body('phone').optional({ checkFalsy: true }).trim().isLength({ max: 30 })
    .withMessage('Phone number must be 30 characters or fewer.'),
];

exports.updateUser = [
  ...exports.id,
  body('name').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'),
  body('role').optional().isIn(ROLES).withMessage('Role is invalid.'),
  body('isActive').optional().isBoolean().withMessage('isActive must be true or false.'),
  body('organization').optional({ checkFalsy: true }).isMongoId().withMessage('Organization ID is invalid.'),
];

exports.handoverList = [
  ...pageRules,
  query('status').optional().isIn(HANDOVER_STATUSES).withMessage('Handover status is invalid.'),
  query('organization').optional().isMongoId().withMessage('Organization ID is invalid.'),
  query('search').optional().trim().isLength({ max: 100 }).withMessage('Search must be 100 characters or fewer.'),
];

exports.activityList = [
  ...pageRules,
  query('user').optional().isMongoId().withMessage('User ID is invalid.'),
  query('action').optional().trim().isLength({ min: 1, max: 80 }).withMessage('Activity action is invalid.'),
];
