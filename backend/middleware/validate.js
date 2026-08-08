const { validationResult } = require("express-validator");

/**
 * handleValidation - runs AFTER an express-validator chain in a route.
 * If any validation rule failed, it returns a 400 with a clean error list.
 * Otherwise it lets the request continue to the controller.
 */
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: "fail",
      message: "Invalid input. Please fix the errors below.",
      errors: errors.array().map((e) => ({
        field: e.path,
        message: e.msg,
      })),
    });
  }

  next();
};

module.exports = { handleValidation };
