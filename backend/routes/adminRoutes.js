const router = require("express").Router();
const { body } = require("express-validator");
const { login, getMe } = require("../controllers/adminController");
const { protect } = require("../middleware/auth");
const { authLimiter } = require("../middleware/rateLimiter");
const { handleValidation } = require("../middleware/validate");

// POST /api/admin/login
router.post(
  "/login",
  authLimiter,
  [
    body("username").trim().notEmpty().withMessage("Username is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  handleValidation,
  login
);

// GET /api/admin/me (protected)
router.get("/me", protect, getMe);

module.exports = router;
