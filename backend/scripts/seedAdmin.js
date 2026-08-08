/**
 * ============================================================
 *  Create the Admin account
 * ============================================================
 *  Run once:   npm run seed
 *
 *  Reads ADMIN_USERNAME / ADMIN_EMAIL / ADMIN_PASSWORD from .env
 *  and inserts the admin into MongoDB. Safe to run multiple times
 *  (it skips if the admin already exists).
 */

require("dotenv").config();
const connectDB = require("../config/db");
const Admin = require("../models/Admin");

const run = async () => {
  await connectDB();

  const username = process.env.ADMIN_USERNAME;
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !email || !password) {
    console.error(
      "ERROR: ADMIN_USERNAME, ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env"
    );
    process.exit(1);
  }

  const exists = await Admin.findOne({ $or: [{ username }, { email }] });
  if (exists) {
    console.log("Admin account already exists. Nothing to do.");
    process.exit(0);
  }

  // pre("save") hook hashes the password automatically
  await Admin.create({ username, email, password });

  console.log(`Admin account created successfully.`);
  console.log(`  Username: ${username}`);
  console.log(`  Email:    ${email}`);
  console.log("You can now log in at http://localhost:5000/admin");

  process.exit(0);
};

run().catch((err) => {
  console.error("Failed to create admin:", err);
  process.exit(1);
});
