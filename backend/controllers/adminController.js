const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

/**
 * POST /api/admin/login
 * Public. Validates username + password, returns a signed JWT.
 */
exports.login = catchAsync(async (req, res, next) => {
  const { username, password } = req.body || {}; // req.body is undefined when no body is sent

  // find by username AND explicitly include the (hidden) password field
  const admin = await Admin.findOne({ username }).select("+password");

  if (!admin || !(await admin.comparePassword(password))) {
    return next(new AppError("Invalid username or password.", 401));
  }

  const token = jwt.sign(
    { id: admin._id, username: admin.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

  res.status(200).json({
    status: "success",
    token,
    admin: {
      id: admin._id,
      username: admin.username,
      email: admin.email,
    },
  });
});

/**
 * GET /api/admin/me
 * Protected. Returns the logged-in admin's info (used by the dashboard
 * to confirm a stored token is still valid).
 */
exports.getMe = catchAsync(async (req, res) => {
  res.status(200).json({
    status: "success",
    admin: {
      id: req.admin._id,
      username: req.admin.username,
      email: req.admin.email,
    },
  });
});
