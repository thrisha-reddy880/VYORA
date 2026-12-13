/**
 * Central error handler.
 *
 * Every error thrown in a route or controller ends up here, so the API always
 * answers with the same JSON shape:
 *   { success: false, message: "...", details?: ... }
 */
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

// Express identifies an error handler by its four arguments.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // If the response already started, let Express close the connection.
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details ?? null;

  // Mongoose: schema validation failed.
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    details = Object.values(err.errors).map((item) => item.message);
  }

  // Mongoose: an id or value could not be cast to the expected type.
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid value for "${err.path}": ${err.value}`;
  }

  // MongoDB: unique index violation.
  if (err.code === 11000) {
    statusCode = 409;
    message = `Duplicate value for: ${Object.keys(err.keyValue || {}).join(', ')}`;
  }

  // Unexpected errors deserve a stack trace in the server logs.
  const isOperational = err instanceof ApiError || statusCode < 500;
  if (!isOperational) {
    console.error('Unhandled error:', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    // Stack traces help development but are never exposed in production.
    ...(env.isProduction ? {} : { stack: err.stack }),
  });
};

export default errorHandler;
