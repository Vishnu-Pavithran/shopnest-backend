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
    const { userId, items } = req.body;
    // 1. Verify the user exists
    const user = await User.findById(userId);
    if (!user) {
      const err = new Error("User not found");
      err.statusCode = 404;
      return;
      next(err);
    }
    // 2. Work out the total from the items
    const total = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    // 3. Create the order (stores the user's ObjectId)
    const order = await Order.create({ user: userId, items, total });
    // 4. Populate the user before replying
    const populated = await order.populate("user", "name email");
    res
      .status(201)
      .json({ success: true, message: "Order created", data: populated });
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

//Aggregate

const testAggregate = async (req, res, next) => {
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

module.exports = {
  getOrders,
  createOrder,
  getUserOrders,
  getOrderById,
  testAggregate,
  updateOrder,
};
