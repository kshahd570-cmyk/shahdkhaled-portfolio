/**
 * ============================================================
 *  Change the admin password
 * ============================================================
 *  Usage:  npm run change-admin-password
 *
 *  1. Set a NEW strong value for ADMIN_PASSWORD in backend/.env
 *  2. Run this script - it updates the existing admin account.
 *     The model's pre-save hook re-hashes the password.
 */

require("dotenv").config();
const connectDB = require("../config/db");
const Admin = require("../models/Admin");

const DEFAULT_PLACEHOLDER = "change_this_strong_password_123";

const run = async () => {
  await connectDB();

  const username = process.env.ADMIN_USERNAME;
  const newPassword = process.env.ADMIN_PASSWORD;

  if (!username || !newPassword) {
    console.error(
      "ERROR: ADMIN_USERNAME and ADMIN_PASSWORD must be set in backend/.env"
    );
    process.exit(1);
  }

  if (newPassword === DEFAULT_PLACEHOLDER) {
    console.error(
      "ERROR: ADMIN_PASSWORD in .env is still the default placeholder. " +
        "Set a real, strong password there first, then re-run this script."
    );
    process.exit(1);
  }

  const admin = await Admin.findOne({ username });
  if (!admin) {
    console.error(
      `Admin '${username}' not found. Run 'npm run seed' first.`
    );
    process.exit(1);
  }

  admin.password = newPassword; // pre-save hook hashes it
  await admin.save();

  console.log(`Password updated successfully for admin '${username}'.`);
  console.log("You can now log in at http://localhost:5000/admin");

  process.exit(0);
};

run().catch((err) => {
  console.error("Failed to update password:", err);
  process.exit(1);
});
