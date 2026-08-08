const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");
const Admin = require("../models/Admin");

/**
 * protect - middleware for protected routes.
 * Verifies the "Authorization: Bearer <token>" header and loads the admin.
 * Attaches the admin document to req.admin for use in controllers.
 */
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";

    if (!header.startsWith("Bearer ")) {
      return next(new AppError("Not authorized. Please log in.", 401));
    }

    const token = header.slice(7); // remove "Bearer "

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        return next(new AppError("Your session has expired. Please log in again.", 401));
      }
      return next(new AppError("Invalid token. Please log in again.", 401));
    }

    const admin = await Admin.findById(decoded.id);
    if (!admin) {
      return next(new AppError("The admin account no longer exists.", 401));
    }

    req.admin = admin;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect };
