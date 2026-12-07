// Formats API, validation, and database errors without exposing production internals.
const env = require('../config/env');

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || 'Internal server error.';
  let errors = error.errors || [];

  if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'Please check the submitted information.';
    errors = Object.values(error.errors).map((item) => ({
      field: item.path,
      msg: item.message,
    }));
  } else if (error.code === 11000) {
    statusCode = 409;
    const field = Object.keys(error.keyPattern || {})[0] || 'value';
    message = `${field} already exists.`;
    errors = [{ field, msg: message }];
  } else if (error.name === 'CastError' || error.name === 'BSONError') {
    statusCode = 400;
    message = 'A supplied ID or value is invalid.';
  } else if (error.type === 'entity.too.large' || error.code === 'LIMIT_FILE_SIZE') {
    statusCode = 413;
    message = 'The submitted content is too large.';
  } else if (error.name === 'MulterError') {
    statusCode = 400;
    message = 'The uploaded file could not be processed.';
  } else if (statusCode >= 500) {
    message = 'Internal server error.';
    console.error(error);
  }

  const response = { success: false, message };
  if (errors.length) {
    response.errors = errors;
  }
  if (env.nodeEnv !== 'production' && error.stack) {
    response.stack = error.stack;
  }

  return res.status(statusCode).json(response);
}

module.exports = errorHandler;
