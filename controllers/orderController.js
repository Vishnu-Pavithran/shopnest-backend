const Order = require("../models/Order");
const User = require("../models/User");

// GET /api/orders: all orders with the user's details
const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email role")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
};

// POST /api/orders
const createOrder = async (req, res, next) => {
  try {
    const { items } = req.body;

    // 1. Get authenticated user ID
    const userId = req.user._id;

    // 2. Verify the user exists
    const user = await User.findById(userId);

    if (!user) {
      const err = new Error("User not found");
      err.statusCode = 404;
      return next(err);
    }

    // 3. Calculate total
    const total = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    // 4. Create order
    const order = await Order.create({
      user: userId,
      items,
      total,
    });

    // 5. Populate user details
    const populated = await order.populate("user", "name email");

    res.status(201).json({
      success: true,
      message: "Order created",
      data: populated,
    });
  } catch (err) {
    next(err);
  }
};

//GET order by ID

const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "user",
      "name email role",
    );

    if (!order) {
      const err = new Error("Order not found");
      err.statusCode = 404;
      return next(err);
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/users/:id/orders: all orders for one user
const getUserOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.params.id })
      // filter by the user's ObjectId
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: orders.length, data: orders });
  } catch (err) {
    next(err);
  }
};

// PUT /api/orders/:id
const updateOrder = async (req, res, next) => {
  try {
    const { items } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      const err = new Error("Order not found");
      err.statusCode = 404;
      return next(err);
    }

    const total = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      {
        items,
        total,
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("user", "name email");

    res.status(200).json({
      success: true,
      message: "Order updated successfully",
      data: updatedOrder,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/my - Get logged-in user's orders
const getMyOrders = async (req, res, next) => {
  try {
    // 1. Get logged-in user's ID
    const userId = req.user._id;

    // 2. Find orders belonging to this user
    const orders = await Order.find({ user: userId })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    // 3. Send response
    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

//Aggregate

const getOrderdelivered = async (req, res, next) => {
  try {
    const data = await Order.aggregate([
      {
        $match: { status: "delivered" },
      },
    ]);

    return res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

const getOrderPending = async (req, res, next) => {
  try {
    const data = await Order.aggregate([
      {
        $match: { status: "pending" },
      },
    ]);

    return res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

const getOrderShipped = async (req, res, next) => {
  try {
    const data = await Order.aggregate([
      {
        $match: { status: "shipped" },
      },
    ]);

    return res.status(200).json({ success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
};

// PUT /api/orders/:id/status
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    // 1. Validate status
    const allowedStatus = ["pending", "shipped", "delivered"];

    if (!allowedStatus.includes(status)) {
      const err = new Error("Invalid order status");
      err.statusCode = 400;
      return next(err);
    }

    // 2. Find order and update status
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      {
        new: true,
        runValidators: true,
      },
    ).populate("user", "name email role");

    // 3. Check order exists
    if (!order) {
      const err = new Error("Order not found");
      err.statusCode = 404;
      return next(err);
    }

    // 4. Send response
    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getOrders,
  createOrder,
  getUserOrders,
  getOrderById,

  updateOrder,
  getMyOrders,
  getOrderdelivered,
  getOrderPending,
  getOrderShipped,
  updateOrderStatus,
};
