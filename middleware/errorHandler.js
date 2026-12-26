const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  // Mongoose validation failed
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join("; ");
  }
  // Duplicate unique field
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `${field} already exists`;
  }
  // Badly formed id
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid id";
  }
  // Token errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token";
  }
  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token has expired";
  }
  const isDev = process.env.NODE_ENV === "development";
  if (isDev) console.error(err.stack);
  res
    .status(statusCode)
    .json({ success: false, message, ...(isDev && { stack: err.stack }) });
};
module.exports = errorHandler;
