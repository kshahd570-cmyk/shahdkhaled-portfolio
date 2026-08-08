/**
 * errorHandler - the final piece of Express middleware.
 * Express routes any error here via next(err).
 *
 * It translates common Mongo/Mongoose errors into friendly HTTP responses
 * and makes sure no internal details (stack traces) leak to the client.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // Mongoose validation error (missing/incorrect fields)
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // Invalid ObjectId (e.g. /api/messages/not-an-id)
  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Duplicate key (e.g. admin username/email already exists)
  if (err.code === 11000) {
    statusCode = 400;
    message = "Duplicate value. That record already exists.";
  }

  // Log real server errors so we can debug them
  if (statusCode >= 500) {
    console.error("UNHANDLED ERROR:", err);
  }

  res.status(statusCode).json({
    status: "error",
    message,
  });
};

module.exports = errorHandler;
