/**
 * ============================================================
 *  API Smoke Test (runs the real server against an in-memory DB)
 * ============================================================
 *  Usage:  npm run test:api
 *
 *  Starts a real MongoDB in memory (binary downloads on first
 *  run), seeds an admin, boots the Express app, and verifies the
 *  entire API flow:
 *    health, contact form, validation, login, auth-protection,
 *    listing, deleting, dashboard + static portfolio serving.
 *
 *  Exits with code 0 when everything passes, 1 when something fails.
 */

process.env.MONGO_URI = ""; // replaced below after memory server starts

const { MongoMemoryServer } = require("mongodb-memory-server");
const mongoose = require("mongoose");
const Admin = require("../models/Admin");

let passed = 0;
let failed = 0;

function assert(condition, label) {
  if (condition) {
    passed++;
    console.log(`  PASS  ${label}`);
  } else {
    failed++;
    console.log(`  FAIL  ${label}`);
  }
}

async function main() {
  console.log("Starting in-memory MongoDB (first run downloads the binary, this can take a few minutes)...");
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri("portfolio_test");
  process.env.MONGO_URI = uri;

  await mongoose.connect(uri);
  console.log("Connected to in-memory MongoDB.");

  // Seed the admin (the model's pre-save hook hashes the password)
  await Admin.create({
    username: "admin",
    email: "admin@example.com",
    password: "StrongPass123!",
  });
  console.log("Seeded admin account (admin / StrongPass123!).");

  // Boot the real Express app (reads JWT_SECRET from backend/.env)
  const app = require("../app");
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.on("listening", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  console.log(`Test server running at ${base}\n`);

  // 1. Health check
  let r = await fetch(`${base}/api/health`);
  assert(r.status === 200, "GET /api/health -> 200");

  // 2. Contact form - valid submission
  r = await fetch(`${base}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test User",
      email: "test@example.com",
      message: "Hello Shahd, this is a test message from the smoke test.",
    }),
  });
  const created = await r.json();
  assert(r.status === 201, "POST /api/contact (valid) -> 201");
  assert(!!(created.data && created.data.id), "POST /api/contact returns the saved message id");

  // 3. Contact form - invalid email is rejected
  r = await fetch(`${base}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "T", email: "not-an-email", message: "hi" }),
  });
  assert(r.status === 400, "POST /api/contact (invalid input) -> 400");

  // 4. Login - wrong password
  r = await fetch(`${base}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "admin", password: "wrong-password" }),
  });
  assert(r.status === 401, "POST /api/admin/login (wrong password) -> 401");

  // 5. Login - correct credentials
  r = await fetch(`${base}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "admin", password: "StrongPass123!" }),
  });
  const login = await r.json();
  assert(r.status === 200 && !!login.token, "POST /api/admin/login (correct) -> 200 + token");

  const authHeaders = { Authorization: `Bearer ${login.token}` };

  // 6. Messages list without a token must be blocked
  r = await fetch(`${base}/api/messages`);
  assert(r.status === 401, "GET /api/messages (no token) -> 401");

  // 7. Messages list with a token
  r = await fetch(`${base}/api/messages`, { headers: authHeaders });
  const list = await r.json();
  assert(r.status === 200 && list.total === 1, "GET /api/messages (with token) -> 200, 1 message");

  // 8. Delete the message
  const msgId = created.data.id;
  r = await fetch(`${base}/api/messages/${msgId}`, {
    method: "DELETE",
    headers: authHeaders,
  });
  assert(r.status === 200, "DELETE /api/messages/:id -> 200");

  // 9. Confirm deletion
  r = await fetch(`${base}/api/messages`, { headers: authHeaders });
  const after = await r.json();
  assert(after.total === 0, "Messages list is empty after delete");

  // 10. Protected admin info
  r = await fetch(`${base}/api/admin/me`, { headers: authHeaders });
  assert(r.status === 200, "GET /api/admin/me -> 200");

  // 11. Portfolio is served as static files
  r = await fetch(`${base}/`);
  const html = await r.text();
  assert(r.status === 200 && html.includes("Shahd Khaled"), "GET / serves the portfolio index.html");

  // 12. Admin dashboard is served
  r = await fetch(`${base}/admin`);
  const dash = await r.text();
  assert(r.status === 200 && dash.includes("Admin Dashboard"), "GET /admin serves the dashboard");

  // 13. Dashboard assets (relative URLs) are served under /admin/
  r = await fetch(`${base}/admin/style.css`);
  assert(r.status === 200, "GET /admin/style.css -> 200");
  r = await fetch(`${base}/admin/app.js`);
  assert(r.status === 200, "GET /admin/app.js -> 200");

  server.close();
  await mongoose.disconnect();
  await mongod.stop();

  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error("SMOKE TEST ERROR:", err);
  process.exit(1);
});
