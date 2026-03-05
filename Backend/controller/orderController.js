const Order = require("../model/Order");
const Cart = require("../model/Cart");
const Product = require("../model/Product");

const createOrder = async (req, res) => {
  try {
    const { shippingAddress, notes } = req.body;

    const cart = await Cart.findOne({ userId: req.user.id }).populate(
      "items.productId"
    );

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const unavailableItem = cart.items.find((item) => !item.productId);
    if (unavailableItem) {
      cart.items = cart.items.filter((item) => item.productId);
      cart.totalPrice = cart.items.reduce(
        (total, item) => total + Number(item.price || 0) * Number(item.quantity || 0),
        0
      );
      await cart.save();
      return res.status(400).json({
        message: "Some products were removed from catalog. Cart updated, please review and place order again.",
      });
    }

    // Check inventory
    for (const item of cart.items) {
      const product = await Product.findById(item.productId._id);
      if (!product) {
        return res.status(400).json({
          message: `Product ${item.productName || ""} is no longer available`,
        });
      }
      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}`,
        });
      }
    }

    const orderItems = cart.items.map((item) => ({
      productId: item.productId._id,
      productName: item.productId.name,
      quantity: item.quantity,
      price: item.price,
      image: item.productId.image,
    }));

    const totalAmount = cart.totalPrice;
    const tax = totalAmount * 0.1; // 10% tax
    const shippingCost = totalAmount > 100 ? 0 : 10;

    const order = new Order({
      userId: req.user.id,
      items: orderItems,
      totalAmount: totalAmount + tax + shippingCost,
      shippingAddress,
      tax,
      shippingCost,
      notes,
      status: "pending",
      paymentStatus: "pending",
    });

    await order.save();

    // Update product stock
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.productId._id, {
        $inc: { stock: -item.quantity },
      });
    }

    // Clear cart
    await Cart.findOneAndUpdate(
      { userId: req.user.id },
      { items: [], totalPrice: 0 }
    );

    res.status(201).json({
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({ message: "Error creating order", error: error.message });
  }
};

const getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "items.productId"
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Check if user owns the order
    if (order.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ message: "Error fetching order", error: error.message });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });
    res.status(200).json({ orders, total: orders.length });
  } catch (error) {
    res.status(500).json({ message: "Error fetching orders", error: error.message });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    if (order.status !== "pending") {
      return res
        .status(400)
        .json({ message: "Can only cancel pending orders" });
    }

    order.status = "cancelled";
    await order.save();

    // Restore product stock
    for (const item of order.items) {
      const product = await Product.findById(item.productId);
      if (!product) continue;
      product.stock += item.quantity;
      await product.save();
    }

    res.status(200).json({
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    res.status(500).json({ message: "Error cancelling order", error: error.message });
  }
};

module.exports = { createOrder, getOrder, getUserOrders, cancelOrder };
