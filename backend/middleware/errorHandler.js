/**
 * errorHandler middleware
 * ───────────────────────
 * Global Express error handler — must be registered LAST in server.js
 * (after all routes) with exactly 4 parameters so Express recognises
 * it as an error-handling middleware.
 *
 * Usage: call next(err) from any route or controller to reach here.
 */
const errorHandler = (err, req, res, _next) => {
  const status  = err.status || err.statusCode || 500;
  const message = err.message || "Internal server error";

  console.error(`[errorHandler] ${status} — ${message}`);
  if (process.env.NODE_ENV !== "production") {
    console.error(err.stack);
  }

  res.status(status).json({
    ok:      false,
    message,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};

module.exports = { errorHandler };