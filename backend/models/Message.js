const mongoose = require("mongoose");

/**
 * Message = one contact form submission.
 * timestamps: true automatically adds createdAt and updatedAt.
 */
const messageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      maxlength: [254, "Email cannot exceed 254 characters"],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email"],
    },
    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      maxlength: [2000, "Message cannot exceed 2000 characters"],
    },
  },
  { timestamps: true }
);

// Index for fast "newest first" listing in the admin dashboard
messageSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Message", messageSchema);
