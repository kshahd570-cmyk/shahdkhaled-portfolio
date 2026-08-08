/**
 * ============================================================
 *  Express application (routes + middleware configuration)
 * ============================================================
 *  Kept separate from server.js so the app can be imported and
 *  tested without automatically opening a port.
 */

const path = require("path");

// Load .env FIRST so every later require sees the variables
require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const cors = require("cors");

const adminRoutes = require("./routes/adminRoutes");
const messageRoutes = require("./routes/messageRoutes");
const { sanitizeInput } = require("./middleware/sanitize");
const { apiLimiter } = require("./middleware/rateLimiter");
const { notFound } = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

/* ------------------------------------------------------------------ */
/* Security middleware (applies to every request)                      */
/* ------------------------------------------------------------------ */
app.use(helmet()); // sets safe HTTP headers
app.use(cors()); // allow cross-origin requests (needed if the front-end is hosted separately)
app.use(express.json({ limit: "10kb" })); // JSON bodies, capped at 10kb
app.use(sanitizeInput); // blocks MongoDB operator injection ($ and . keys) in JSON bodies

/* ------------------------------------------------------------------ */
/* Rate limiting (per-IP) for all API calls                            */
/* ------------------------------------------------------------------ */
app.use("/api", apiLimiter);

/* ------------------------------------------------------------------ */
/* REST API routes                                                     */
/* ------------------------------------------------------------------ */
app.use("/api/admin", adminRoutes); // POST /login, GET /me
app.use("/api", messageRoutes); // POST /contact, GET/DELETE /messages...

// Simple health check: GET /api/health
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "success", message: "Server is running" });
});

/* ------------------------------------------------------------------ */
/* Static files - serve the EXISTING portfolio (untouched design)      */
/* ------------------------------------------------------------------ */
const projectRoot = path.join(__dirname, ".."); // backend/.. = the portfolio folder
app.use(express.static(projectRoot));

/* ------------------------------------------------------------------ */
/* Admin dashboard page + assets                                       */
/* ------------------------------------------------------------------ */
// Exact /admin -> serve the dashboard HTML
app.use("/admin", express.static(path.join(__dirname, "public", "admin")));
app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin", "index.html"));
});

// /admin/style.css, /admin/app.js, etc. -> serve the dashboard assets.
// (The dashboard HTML references its CSS/JS with relative paths, so the
//  browser asks for /admin/style.css and /admin/app.js. Without this mount
//  those requests 404.)

app.use("/admin", express.static(path.join(__dirname, "public", "admin")));
/* ------------------------------------------------------------------ */
/* 404 + central error handler (must be registered last)               */
/* ------------------------------------------------------------------ */
app.use(notFound);
app.use(errorHandler);

module.exports = app;
