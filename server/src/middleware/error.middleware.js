const ApiError = require('../utils/ApiError');
const env = require('../config/env');

/**
 * Converts any thrown error (ApiError, Mongoose error, JWT error, or
 * unexpected error) into a consistent JSON error response.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let error = err;

  if (!(error instanceof ApiError)) {
    // Mongoose validation error
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      error = ApiError.badRequest('Validation failed', messages);
    }
    // Mongoose duplicate key error
    else if (error.code === 11000) {
      const field = Object.keys(error.keyValue || {})[0];
      error = ApiError.conflict(`Duplicate value for field: ${field}`);
    }
    // Mongoose invalid ObjectId
    else if (error.name === 'CastError') {
      error = ApiError.badRequest(`Invalid value for field: ${error.path}`);
    }
    // JWT errors
    else if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      error = ApiError.unauthorized('Invalid or expired token.');
    } else {
      const statusCode = error.statusCode || 500;
      error = new ApiError(statusCode, error.message || 'Internal server error', [], error.stack);
    }
  }

  if (!env.isProd && error.statusCode >= 500) {
    // eslint-disable-next-line no-console
    console.error(error.stack);
  }

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    errors: error.errors,
    ...(env.isProd ? {} : { stack: error.stack }),
  });
}

function notFoundHandler(req, res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

module.exports = { errorHandler, notFoundHandler };
