const express = require("express");
const router = express.Router();
const {
  createOrder,
  getOrder,
  getUserOrders,
  cancelOrder,
} = require("../controller/orderController");
const { authMiddleware } = require("../middleware/auth");

router.use(authMiddleware);

router.post("/", createOrder);
router.get("/", getUserOrders);
router.get("/:id", getOrder);
router.post("/:id/cancel", cancelOrder);

module.exports = router;
