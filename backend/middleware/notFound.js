/**
 * notFound - catches requests that matched no route.
 * Returns a clean JSON 404 (never leaks stack traces).
 */
const notFound = (req, res) => {
  res.status(404).json({
    status: "fail",
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

module.exports = { notFound };
