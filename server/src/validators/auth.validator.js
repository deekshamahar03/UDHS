// Validates authentication and profile request bodies.
const { body } = require('express-validator');

const passwordRule = (field) => body(field)
  .isString()
  .withMessage('Password must be text.')
  .isLength({ min: 8, max: 128 })
  .withMessage('Password must be between 8 and 128 characters.')
  .matches(/^(?=.*[A-Za-z])(?=.*\d).+$/)
  .withMessage('Password must include at least one letter and one number.');

exports.register = [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters.'),
  body('email').trim().isEmail().withMessage('Enter a valid email address.').toLowerCase(),
  passwordRule('password'),
  body('organizationName').optional({ checkFalsy: true }).trim().isLength({ min: 2, max: 120 })
    .withMessage('Organization name must be 2–120 characters.'),
  body('organizationType').optional().isIn([
    'company', 'college', 'club', 'ngo', 'startup', 'government', 'other',
  ]).withMessage('Choose a valid organization type.'),
];

exports.login = [
  body('email').trim().isEmail().withMessage('Enter a valid email address.').toLowerCase(),
  body('password').isString().notEmpty().withMessage('Password is required.'),
];

exports.profile = [
  body('name').optional().trim().isLength({ min: 2, max: 80 })
    .withMessage('Name must be 2–80 characters.'),
  body('phone').optional({ checkFalsy: true }).trim().isLength({ max: 30 })
    .withMessage('Phone number must be 30 characters or fewer.'),
  body('department').optional({ checkFalsy: true }).trim().isLength({ max: 100 })
    .withMessage('Department must be 100 characters or fewer.'),
  body('designation').optional({ checkFalsy: true }).trim().isLength({ max: 100 })
    .withMessage('Designation must be 100 characters or fewer.'),
];

exports.changePassword = [
  body('currentPassword').isString().notEmpty().withMessage('Current password is required.'),
  passwordRule('newPassword'),
];
