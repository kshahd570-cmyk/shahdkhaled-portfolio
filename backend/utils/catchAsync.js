/**
 * catchAsync - wraps an async controller so that any rejected promise
 * is forwarded to Express's error handler automatically.
 * Without this, an async error would crash the process or hang the request.
 */
module.exports = (fn) => (req, res, next) => {
  fn(req, res, next).catch(next);
};
