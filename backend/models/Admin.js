const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

/**
 * Admin = the person who logs into the dashboard.
 *
 * Security notes:
 *  - password is stored as a bcrypt hash (never plain text)
 *  - "select: false" means the password is NOT returned by queries
 *    unless we explicitly ask for it (.select("+password"))
 */
const adminSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [50, "Username cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },
  },
  { timestamps: true }
);

// Hash the password automatically every time it is set/changed.
// This runs BEFORE the document is saved to the database.
// (Mongoose 9 middleware is async/await only - no next() callback.)
adminSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const saltRounds = 12;
  this.password = await bcrypt.hash(this.password, saltRounds);
});

// Compare a plain-text password with the stored hash.
adminSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("Admin", adminSchema);
