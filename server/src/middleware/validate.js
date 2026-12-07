// Returns express-validator errors in the documented API response format.
const { validationResult } = require('express-validator');

function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Please check the submitted information.',
      errors: result.array().map(({ path, param, msg }) => ({
        field: path || param,
        msg,
      })),
    });
  }

  return next();
}

module.exports = validate;
