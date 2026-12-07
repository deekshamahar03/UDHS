// Returns express-validator errors in the documented API response format.
const { validationResult } = require('express-validator');
const { getStoredRelativePath, removeStoredFile } = require('../utils/fileStorage');

function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const sendValidationErrors = () => res.status(400).json({
      success: false,
      message: 'Please check the submitted information.',
      errors: result.array().map(({ path, param, msg }) => ({
        field: path || param,
        msg,
      })),
    });

    if (req.file && req.file.path) {
      return Promise.resolve()
        .then(() => removeStoredFile(getStoredRelativePath(req.file.path)))
        .then(sendValidationErrors)
        .catch(next);
    }
    return sendValidationErrors();
  }

  return next();
}

module.exports = validate;
