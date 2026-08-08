/**
 * ============================================================
 *  Server Entry Point
 * ============================================================
 *  Connects to MongoDB, then starts listening.
 *  The Express app itself lives in app.js.
 */

require("dotenv").config();

const connectDB = require("./config/db");
const app = require("./app");

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Portfolio:  http://localhost:${PORT}`);
    console.log(`Dashboard:  http://localhost:${PORT}/admin`);
  });
});
