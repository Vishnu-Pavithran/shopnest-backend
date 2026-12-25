// controllers/userController.js

const bcrypt = require("bcryptjs");
const User = require("../models/User");

//GET - all users
const getUsers = async (req, res, next) => {
  try {
    const { role } = req.query;
    const users = await User.find(role ? { role } : {});
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    next(err);
  }
};
// GET - User by ID

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (err) {
    next(err);
  }
};

///POST -  Create user
const createUser = async (req, res, next) => {
  try {
    const { name, email, role } = req.body;
    if (!name || !email) {
      return res
        .status(400)
        .json({ success: false, message: "Name and email are required" });
    }
    const newUser = await User.create({ name, email, role });
    res
      .status(201)
      .json({ success: true, message: "User created", data: newUser });
  } catch (err) {
    next(err);
  }
};
/// update user
const updateUser = async (req, res, next) => {
  try {
    const updated = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }
    res
      .status(200)
      .json({ success: true, message: "User updated", data: updated });
  } catch (err) {
    next(err);
  }
};
///delete User
const deleteUser = async (req, res) => {
  const deleted = await User.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: "User not found" });
  }
  res
    .status(200)
    .json({ success: true, message: "User deleted", data: deleted });
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
