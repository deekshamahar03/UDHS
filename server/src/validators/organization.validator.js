// Validates organization create and update requests.
const { body, param } = require('express-validator');

const organizationTypes = ['company', 'college', 'club', 'ngo', 'startup', 'government', 'other'];

exports.create = [
  body('name').trim().isLength({ min: 2, max: 120 })
    .withMessage('Organization name must be 2–120 characters.'),
  body('type').optional().isIn(organizationTypes).withMessage('Choose a valid organization type.'),
  body('description').optional({ checkFalsy: true }).trim().isLength({ max: 1000 })
    .withMessage('Description must be 1000 characters or fewer.'),
  body('website').optional({ checkFalsy: true }).trim().isURL()
    .withMessage('Enter a valid website URL.'),
];

exports.update = [
  param('id').isMongoId().withMessage('Organization ID is invalid.'),
  body('name').optional().trim().isLength({ min: 2, max: 120 })
    .withMessage('Organization name must be 2–120 characters.'),
  body('type').optional().isIn(organizationTypes).withMessage('Choose a valid organization type.'),
  body('description').optional({ checkFalsy: true }).trim().isLength({ max: 1000 })
    .withMessage('Description must be 1000 characters or fewer.'),
  body('website').optional({ checkFalsy: true }).trim().isURL()
    .withMessage('Enter a valid website URL.'),
];
