const express = require("express");
const router = express.Router();
const {
  getCart,
  addToCart,
  removeFromCart,
  updateCartItem,
  clearCart,
} = require("../controller/cartController");
const { authMiddleware } = require("../middleware/auth");

router.use(authMiddleware);

router.get("/", getCart);
router.post("/add", addToCart);
router.post("/remove", removeFromCart);
router.put("/update", updateCartItem);
router.post("/clear", clearCart);

module.exports = router;
