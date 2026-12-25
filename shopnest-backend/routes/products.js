const express = require("express");
const {
  getProducts,
  getProductById,
  createProduct,
  createMultipleProducts,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");
const { protect, adminOnly, authorize } = require("../middleware/auth");
const router = express.Router();

router.get("/", getProducts);
router.get("/:id", getProductById);

router.use(protect);

router.post("/", authorize("admin"), createProduct);
router.post("/bulk", authorize("admin"), createMultipleProducts);
router.put("/:id", authorize("admin"), updateProduct);
router.delete("/:id", authorize("admin"), deleteProduct);

module.exports = router;
