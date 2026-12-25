const express = require("express");
const { protect, adminOnly, authorize } = require("../middleware/auth");
const router = express.Router();
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} = require("../controllers/userController");

const { getUserOrders } = require("../controllers/orderController");

router.get("/:id", getUserById);
router.get("/", getUsers);

router.use(protect);

router.post("/", authorize("admin"), createUser);
router.put("/:id", authorize("admin"), updateUser);
router.delete("/:id", authorize("admin"), deleteUser);
router.get("/:id/orders", authorize("admin user"), getUserOrders);

module.exports = router;
