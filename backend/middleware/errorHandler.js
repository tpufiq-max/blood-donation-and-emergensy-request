import { ApiError } from "../utils/ApiError.js";

// Catches any route hit that did not match
export const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// Centralized error handler — formats every error response consistently.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  let status = err.status || err.statusCode || 500;
  let message = err.message || "Internal server error";
  let details = err.details;

  // Mongoose validation
  if (err.name === "ValidationError") {
    status = 400;
    details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = "Validation failed";
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    status = 409;
    message = `Duplicate value for: ${Object.keys(err.keyValue).join(", ")}`;
  }

  // Mongoose cast error (bad ObjectId, etc.)
  if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  if (process.env.NODE_ENV !== "test") {
    // eslint-disable-next-line no-console
    console.error(`[${new Date().toISOString()}] ${status} ${message}`);
    if (status >= 500) console.error(err.stack);
  }

  res.status(status).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
};
