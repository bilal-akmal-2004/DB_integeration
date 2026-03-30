const { logger } = require("../utils/logger");

// Custom error class
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Error handler middleware
const errorHandler = (err, req, res, next) => {
  // Log error
  logger.error({
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
  });

  // Default error
  let error = { ...err };
  error.message = err.message;

  // Handle specific errors
  if (err.name === "SequelizeValidationError") {
    error.message = err.errors.map((e) => e.message).join(", ");
    error.statusCode = 400;
  }

  if (err.name === "SequelizeUniqueConstraintError") {
    error.message = "Duplicate entry found";
    error.statusCode = 400;
  }

  // Send response
  res.status(error.statusCode || 500).json({
    status: error.status || "error",
    message: error.message || "Internal Server Error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
};

module.exports = errorHandler;
module.exports.AppError = AppError;
