const rateLimit = require("express-rate-limit");

/**
 * General API limiter - every /api request is counted.
 * Prevents a single client from hammering the API.
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "fail",
    message: "Too many requests. Please try again in a few minutes.",
  },
});

/**
 * Contact form limiter - tighter, because this is a public endpoint.
 * 10 messages per hour per IP is plenty for a portfolio contact form
 * and blocks automated spam.
 */
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "fail",
    message: "Too many messages sent. Please try again in an hour.",
  },
});

/**
 * Login limiter - the tightest. 5 attempts per 15 minutes per IP
 * slows down brute-force password guessing.
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "fail",
    message: "Too many login attempts. Please wait 15 minutes and try again.",
  },
});

module.exports = { apiLimiter, contactLimiter, authLimiter };
