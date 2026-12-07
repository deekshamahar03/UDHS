// Validates user directory search parameters.
const { query } = require('express-validator');

exports.search = [
  query('q').optional().trim().isLength({ max: 80 })
    .withMessage('Search text must be 80 characters or fewer.'),
];
