const Message = require("../models/Message");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");

/**
 * POST /api/contact
 * Public. Saves a contact form submission to MongoDB.
 */
exports.createMessage = catchAsync(async (req, res) => {
  const { name, email, message } = req.body || {}; // req.body is undefined when no body is sent

  const saved = await Message.create({ name, email, message });

  res.status(201).json({
    status: "success",
    message: "Your message has been sent. Thank you!",
    data: {
      id: saved._id,
      name: saved.name,
      email: saved.email,
      message: saved.message,
      createdAt: saved.createdAt,
    },
  });
});

/**
 * GET /api/messages?page=1&limit=10
 * Protected. Lists messages, newest first, with pagination.
 */
exports.getMessages = catchAsync(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const [messages, total] = await Promise.all([
    Message.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    Message.countDocuments(),
  ]);

  res.status(200).json({
    status: "success",
    results: messages.length,
    total,
    page,
    totalPages: Math.ceil(total / limit) || 1,
    data: messages,
  });
});

/**
 * GET /api/messages/:id
 * Protected. Returns a single message.
 */
exports.getMessage = catchAsync(async (req, res, next) => {
  const message = await Message.findById(req.params.id);

  if (!message) {
    return next(new AppError("Message not found.", 404));
  }

  res.status(200).json({
    status: "success",
    data: message,
  });
});

/**
 * DELETE /api/messages/:id
 * Protected. Deletes a single message.
 */
exports.deleteMessage = catchAsync(async (req, res, next) => {
  const message = await Message.findByIdAndDelete(req.params.id);

  if (!message) {
    return next(new AppError("Message not found.", 404));
  }

  res.status(200).json({
    status: "success",
    message: "Message deleted successfully.",
    data: { id: message._id },
  });
});
