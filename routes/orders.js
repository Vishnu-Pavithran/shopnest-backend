const express = require("express");
const router = express.Router();
const {
  getOrders,
  getOrderById,
  createOrder,
  getUserOrders,
  testAggregate,
  updateOrder,
} = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/auth");

router.get("/", getOrders);
router.get("/:id", getOrderById);

//router.use(protect);
router.post("/", protect, authorize("admin"), createOrder);
router.get("/users/:id/orders", protect, getUserOrders);

router.put("/:id", protect, updateOrder);
router.get("/test/aggregate", testAggregate);

module.exports = router;
