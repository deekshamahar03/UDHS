// Validates handover bodies, review decisions, and list query parameters.
const { body, param, query } = require('express-validator');
const { HANDOVER_STATUSES, PRIORITIES } = require('../utils/constants');

const frequencies = ['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'adhoc'];
const dependencyTypes = ['system', 'vendor', 'team', 'approval', 'tool', 'other'];

function createFields() {
  return [
    body('title').trim().isLength({ min: 2, max: 200 }).withMessage('Title must be 2–200 characters.'),
    body('organization').optional({ checkFalsy: true }).isMongoId().withMessage('Organization ID is invalid.'),
    body('organizationName').optional({ checkFalsy: true }).trim().isLength({ min: 2, max: 120 })
      .withMessage('Organization name must be 2–120 characters.'),
    body('department').trim().isLength({ min: 1, max: 120 }).withMessage('Department is required.'),
    body('description').trim().isLength({ min: 1, max: 5000 }).withMessage('Description is required.'),
    body('outgoingPerson').optional().isObject().withMessage('Outgoing person must be an object.'),
    body('outgoingPerson.name').optional().trim().isLength({ min: 2, max: 80 })
      .withMessage('Outgoing person name must be 2–80 characters.'),
    body('outgoingPerson.email').optional().trim().isEmail().withMessage('Outgoing person email is invalid.'),
    body('successor').optional().isObject().withMessage('Successor must be an object.'),
    body('successor.user').optional({ checkFalsy: true }).isMongoId().withMessage('Successor user ID is invalid.'),
    body('successor.startDate').optional({ checkFalsy: true }).isISO8601().toDate()
      .withMessage('Successor start date is invalid.'),
    body('responsibilities').optional().isArray({ max: 50 }).withMessage('Add no more than 50 responsibilities.'),
    body('responsibilities.*.title').optional().trim().isLength({ min: 1, max: 160 })
      .withMessage('Responsibility title is required.'),
    body('responsibilities.*.frequency').optional().isIn(frequencies)
      .withMessage('Responsibility frequency is invalid.'),
    body('responsibilities.*.priority').optional().isIn(PRIORITIES)
      .withMessage('Responsibility priority is invalid.'),
    body('contacts').optional().isArray({ max: 50 }).withMessage('Add no more than 50 contacts.'),
    body('contacts.*.name').optional().trim().isLength({ min: 1, max: 120 })
      .withMessage('Contact name is required.'),
    body('contacts.*.email').optional({ checkFalsy: true }).trim().isEmail()
      .withMessage('Contact email is invalid.'),
    body('dependencies').optional().isArray({ max: 50 }).withMessage('Add no more than 50 dependencies.'),
    body('dependencies.*.name').optional().trim().isLength({ min: 1, max: 160 })
      .withMessage('Dependency name is required.'),
    body('dependencies.*.type').optional().isIn(dependencyTypes).withMessage('Dependency type is invalid.'),
    body('dependencies.*.criticality').optional().isIn(PRIORITIES)
      .withMessage('Dependency criticality is invalid.'),
    body('upcomingDeadlines').optional().isArray({ max: 50 }).withMessage('Add no more than 50 deadlines.'),
    body('upcomingDeadlines.*.title').optional().trim().isLength({ min: 1, max: 160 })
      .withMessage('Deadline title is required.'),
    body('upcomingDeadlines.*.date').optional().isISO8601().toDate().withMessage('Deadline date is invalid.'),
    body('notes').optional({ checkFalsy: true }).isString().isLength({ max: 10000 })
      .withMessage('Notes must be 10000 characters or fewer.'),
  ];
}

exports.create = createFields();
exports.update = [
  param('id').isMongoId().withMessage('Handover ID is invalid.'),
  ...createFields().map((rule) => rule.optional()),
];
exports.id = [param('id').isMongoId().withMessage('Handover ID is invalid.')];
exports.list = [
  query('status').optional().isIn(HANDOVER_STATUSES).withMessage('Handover status is invalid.'),
  query('role').optional().isIn(['outgoing', 'successor', 'all']).withMessage('Handover role is invalid.'),
  query('search').optional().trim().isLength({ max: 100 }).withMessage('Search must be 100 characters or fewer.'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer.'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50.'),
  query('sort').optional().isIn([
    'createdAt', '-createdAt', 'updatedAt', '-updatedAt', 'title', '-title',
    'completenessScore', '-completenessScore',
  ]).withMessage('Sort value is invalid.'),
];
exports.review = [
  ...exports.id,
  body('decision').isIn(['accepted', 'rejected']).withMessage('Decision must be accepted or rejected.'),
  body('comment').if(body('decision').equals('rejected')).trim().isLength({ min: 1, max: 2000 })
    .withMessage('A comment is required when rejecting a handover.'),
  body('comment').optional({ checkFalsy: true }).isLength({ max: 2000 })
    .withMessage('Comment must be 2000 characters or fewer.'),
];
