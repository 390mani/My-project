const express = require("express");
const router = express.Router();
const upload = require('../middleware/multer')
const {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  createProduct,
  getAllProductsAdmin,
  updateProduct,
  deleteProduct,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  updatePaymentStatus,
  getDashboardStats,
  getAllContactMessages,
  getAllNewsletterSubscribers,
} = require("../controller/adminController");
const { authMiddleware, adminMiddleware } = require("../middleware/auth");

router.use(authMiddleware, adminMiddleware);

// ===== USER ROUTES =====
router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

// ===== PRODUCT ROUTES =====
router.post("/products", upload.single("image"), createProduct);
router.get("/products", getAllProductsAdmin);
router.put("/products/:id", upload.single("image"), updateProduct);
router.delete("/products/:id", deleteProduct);

// ===== ORDER ROUTES =====
router.get("/orders", getAllOrders);
router.get("/orders/:id", getOrderById);
router.put("/orders/:id/status", updateOrderStatus);
router.put("/orders/:id/payment", updatePaymentStatus);

// ===== DASHBOARD STATS =====
router.get("/dashboard", getDashboardStats);
router.get("/messages", getAllContactMessages);
router.get("/newsletter", getAllNewsletterSubscribers);

module.exports = router;
