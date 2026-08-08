const router = require("express").Router();
const { body, param } = require("express-validator");
const {
  createMessage,
  getMessages,
  getMessage,
  deleteMessage,
} = require("../controllers/messageController");
const { protect } = require("../middleware/auth");
const { contactLimiter } = require("../middleware/rateLimiter");
const { handleValidation } = require("../middleware/validate");

// POST /api/contact (public - used by the portfolio contact form)
router.post(
  "/contact",
  contactLimiter,
  [
    body("name")
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must be between 2 and 100 characters"),
    body("email")
      .trim()
      .isEmail()
      .withMessage("A valid email address is required")
      .normalizeEmail(),
    body("message")
      .trim()
      .isLength({ min: 5, max: 2000 })
      .withMessage("Message must be between 5 and 2000 characters"),
  ],
  handleValidation,
  createMessage
);

// All routes below require a valid admin JWT.

// GET /api/messages (list with pagination)
router.get("/messages", protect, getMessages);

// GET /api/messages/:id (single message)
router.get(
  "/messages/:id",
  protect,
  [param("id").isMongoId().withMessage("Invalid message id")],
  handleValidation,
  getMessage
);

// DELETE /api/messages/:id
router.delete(
  "/messages/:id",
  protect,
  [param("id").isMongoId().withMessage("Invalid message id")],
  handleValidation,
  deleteMessage
);

module.exports = router;
