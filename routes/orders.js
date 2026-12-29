const express = require("express");
const router = express.Router();
const {
  getOrders,
  getOrderById,
  createOrder,
  getUserOrders,
  updateOrder,
  getMyOrders,
  getOrderdelivered,
  getOrderPending,
  getOrderShipped,
  updateOrderStatus,
} = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/auth");

router.get("/my", protect, getMyOrders);
router.get("/delivered", getOrderdelivered);
router.get("/pending", getOrderPending);
router.get("/shipped", getOrderShipped);
router.get("/", protect, getOrders);
router.get("/:id", getOrderById);
router.get("/users/:id/orders", protect, getUserOrders);

router.put("/:id/status", protect, authorize("admin"), updateOrderStatus);
router.put("/:id", protect, updateOrder);

router.post("/", protect, createOrder);

module.exports = router;
