/**
 * AppError - an "expected" error we create on purpose.
 * The error handler uses statusCode to decide the HTTP status returned.
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
