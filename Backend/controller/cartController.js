const Cart = require("../model/Cart");
const Product = require("../model/Product");

const calculateTotalPrice = (items = []) =>
  items.reduce((total, item) => total + Number(item.price || 0) * Number(item.quantity || 0), 0);

const loadPopulatedCart = async (userId) => {
  let cart = await Cart.findOne({ userId }).populate("items.productId");

  if (!cart) {
    cart = new Cart({ userId, items: [], totalPrice: 0 });
    await cart.save();
    return Cart.findById(cart._id).populate("items.productId");
  }

  const validItems = cart.items.filter((item) => item.productId);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    cart.totalPrice = calculateTotalPrice(validItems);
    await cart.save();
    cart = await Cart.findById(cart._id).populate("items.productId");
  }

  return cart;
};

const getCart = async (req, res) => {
  try {
    const cart = await loadPopulatedCart(req.user.id);

    res.status(200).json({ cart });
  } catch (error) {
    res.status(500).json({ message: "Error fetching cart", error: error.message });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const qty = Number(quantity);

    if (!productId || !qty || qty < 1) {
      return res.status(400).json({ message: "Invalid product or quantity" });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    let cart = await Cart.findOne({ userId: req.user.id });

    if (!cart) {
      cart = new Cart({ userId: req.user.id, items: [] });
    }

    const existingItem = cart.items.find(
      (item) => item.productId.toString() === productId
    );

    if (existingItem) {
      existingItem.quantity += qty;
    } else {
      cart.items.push({
        productId,
        quantity: qty,
        price: product.price,
      });
    }

    cart.totalPrice = calculateTotalPrice(cart.items);

    await cart.save();
    const populatedCart = await loadPopulatedCart(req.user.id);

    res.status(200).json({
      message: "Product added to cart",
      cart: populatedCart,
    });
  } catch (error) {
    res.status(500).json({ message: "Error adding to cart", error: error.message });
  }
};

const removeFromCart = async (req, res) => {
  try {
    const { productId } = req.body;

    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    cart.items = cart.items.filter(
      (item) => item.productId.toString() !== productId
    );

    cart.totalPrice = calculateTotalPrice(cart.items);

    await cart.save();
    const populatedCart = await loadPopulatedCart(req.user.id);

    res.status(200).json({
      message: "Product removed from cart",
      cart: populatedCart,
    });
  } catch (error) {
    res.status(500).json({ message: "Error removing from cart", error: error.message });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const qty = Number(quantity);

    if (!qty || qty < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const cartItem = cart.items.find(
      (item) => item.productId.toString() === productId
    );
    if (!cartItem) {
      return res.status(404).json({ message: "Item not in cart" });
    }

    cartItem.quantity = qty;

    cart.totalPrice = calculateTotalPrice(cart.items);

    await cart.save();
    const populatedCart = await loadPopulatedCart(req.user.id);

    res.status(200).json({
      message: "Cart item updated",
      cart: populatedCart,
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating cart", error: error.message });
  }
};

const clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ userId: req.user.id });
    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();
    const populatedCart = await loadPopulatedCart(req.user.id);

    res.status(200).json({ message: "Cart cleared", cart: populatedCart });
  } catch (error) {
    res.status(500).json({ message: "Error clearing cart", error: error.message });
  }
};

module.exports = {
  getCart,
  addToCart,
  removeFromCart,
  updateCartItem,
  clearCart,
};
