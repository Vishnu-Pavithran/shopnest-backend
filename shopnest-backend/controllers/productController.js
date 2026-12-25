const Product = require("../models/Product");

// GET /api/products: all products list
const getProducts = async (req, res, next) => {
  try {
    const { category, maxPrice } = req.query;

    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (maxPrice !== undefined) {
      filter.price = { $lte: Number(maxPrice) };
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    res
      .status(200)
      .json({ success: true, count: products.length, data: products });
  } catch (err) {
    next(err);
  }
};
//GET /api/products/:id

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res
        .status(404)
        .json({ success: false, message: "Product ot found" });
    }

    res.status(200).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

// POST /api/products
const createProduct = async (req, res, next) => {
  try {
    // 3. Create the product
    const { name, description, price, category, isActive } = req.body;
    const product = await Product.create({
      name,
      description,
      price,
      category,
      isActive,
    });
    res.status(201).json({
      success: true,
      message: "Product created successfully",
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

//POST - /api/products/bulk

const createMultipleProducts = async (req, res, next) => {
  try {
    const products = await Product.insertMany(req.body);
    res.status(201).json({
      success: true,
      message: "Products created successfully",
      count: products.length,
      data: products,
    });
  } catch (err) {
    next(err);
  }
};

//PUT /api/products/:id

const updateProduct = async (req, res, next) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, {
      //new: true,
      returnDocument: "after",
      runValidators: true,
    });
    if (!updated) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }
  } catch (err) {
    next(err);
  }
};

//DELETE /api/products/:id

const deleteProduct = async (req, res, next) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    }
    res
      .status(200)
      .json({ success: true, message: "Product deleted successfully" });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getProducts,
  createProduct,
  createMultipleProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
