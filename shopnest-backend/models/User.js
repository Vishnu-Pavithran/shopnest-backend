// models/User.js
const mongoose = require("mongoose");
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[\w-]+@([\w-]+\.)+[\w-]{2,4}$/, "Invalid email format"],
    },
    password: {
      type: String,
      required: true,
      minlength: [6, "Password must be at least 6 characters"],
      select: false, // hidden from queries by default
    },
    role: {
      type: String,
      enum: {
        values: ["user", "admin", "superadmin"],
        message: "{VALUE} is not a valid role",
      },
      default: "user",
    },
    age: {
      type: Number,
      min: [0, "Age cannot be negative"],
      max: [120, "Age is too large"],
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
  // adds createdAt and updatedAt
);

const User = mongoose.model("User", userSchema);
module.exports = User;
