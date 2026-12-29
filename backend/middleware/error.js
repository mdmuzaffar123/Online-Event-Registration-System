// 404 handler for unmatched routes.
export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Centralized error handler with a consistent response shape.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.message || "Internal server error";

  // Mongoose: bad ObjectId
  if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }
  // Mongoose: validation error
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors).map((e) => e.message).join(", ");
  }
  // Mongo: duplicate key
  if (err.code === 11000) {
    status = 409;
    const keys = Object.keys(err.keyValue || err.keyPattern || {});
    if (keys.includes("user") && keys.includes("event")) {
      message = "You are already registered for this event.";
    } else {
      message = `Duplicate value for ${keys[0] || "field"}.`;
    }
  }

  if (status >= 500) console.error("[error]", err);

  res.status(status).json({ success: false, message });
}
