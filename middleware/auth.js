const jwt = require("jsonwebtoken");
const User = require("../models/User");
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      const err = new Error("No token, authorisation denied");
      err.statusCode = 401;
      return next(err);
    }
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      const err = new Error("User no longer exists");
      err.statusCode = 401;
      return next(err);
    }
    req.user = user;
    next();
  } catch (err) {
    if (err.name === "JsonWebTokenError") {
      err.message = "Invalid token";
      err.statusCode = 401;
    } else if (err.name === "TokenExpiredError") {
      err.message = "Token has expired, please log in again";
      err.statusCode = 401;
    }
    next(err);
  }
};

// admin only access
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  const err = new Error("Access denied, admin only");
  err.statusCode = 403;
  next(err);
};

// Role based authorization
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      const err = new Error(`Role "${req.user.role}" is not authorised`);
      err.statusCode = 403;
      return next(err);
    }
    next();
  };
};

module.exports = { protect, adminOnly, authorize };
