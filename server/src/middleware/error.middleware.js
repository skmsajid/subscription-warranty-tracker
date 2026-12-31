const AppError = require('../utils/AppError');

const formatErrors = (errors) =>
  errors.map((error) => ({
    field: error.field || '',
    message: error.message || 'Invalid value',
  }));

const errorMiddleware = (err, req, res, next) => {
  let statusCode = 500;
  let message = 'Internal server error';
  let errors = [];

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = Array.isArray(err.errors) ? formatErrors(err.errors) : [];
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.entries(err.errors || {}).map(([field, error]) => ({
      field,
      message: error.message,
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid value';
    errors = [{ field: err.path || '', message: err.message }];
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'A record with this value already exists';
    errors = Object.keys(err.keyValue || {}).map((field) => ({
      field,
      message: `${field} already exists`,
    }));
  } else if (
    err.name === 'JsonWebTokenError' ||
    err.name === 'TokenExpiredError'
  ) {
    statusCode = 401;
    message = 'Unauthorized';
  } else if (
    err instanceof SyntaxError &&
    (err.status === 400 || err.statusCode === 400) &&
    (err.type === 'entity.parse.failed' || err.body !== undefined)
  ) {
    statusCode = 400;
    message = 'Malformed JSON';
  }

  if (statusCode === 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: formatErrors(errors),
  });
};

module.exports = errorMiddleware;
