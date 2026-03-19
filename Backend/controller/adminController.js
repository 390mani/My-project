const User = require("../model/User");
const Product = require("../model/Product");
const Order = require("../model/Order");
const Cart = require("../model/Cart");
const ContactMessage = require("../model/ContactMessage");
const NewsletterSubscriber = require("../model/NewsletterSubscriber");

// ===== USER MANAGEMENT =====
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json({ users, total: users.length });
  } catch (error) {
    res.status(500).json({ message: "Error fetching users", error: error.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ user });
  } catch (error) {
    res.status(500).json({ message: "Error fetching user", error: error.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const { firstName, lastName, phone, address, isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { firstName, lastName, phone, address, isActive },
      { new: true }
    ).select("-password");

    res.status(200).json({
      message: "User updated successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating user", error: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting user", error: error.message });
  }
};

// ===== PRODUCT MANAGEMENT =====
const createProduct = async (req, res) => {
  try {
    const { name, description, category, price, stock, discount } = req.body;

    if (!name || !description || !category || price === undefined || stock === undefined) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Please upload a product image" });
    }

    const imageUrl = req.file.path || req.file.secure_url;
    if (!imageUrl) {
      return res.status(400).json({ message: "Invalid uploaded image" });
    }

    const newProduct = new Product({
      name,
      description,
      category,
      price: Number(price),
      stock: Number(stock),
      discount: Number(discount || 0),
      image: imageUrl,
    });

    await newProduct.save();

    res.status(201).json({
      message: "Product created successfully",
      product: newProduct,
    });
  } catch (error) {
    res.status(500).json({ message: "Error creating product", error: error.message });
  }
};

const getAllProductsAdmin = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json({ products, total: products.length });
  } catch (error) {
    res.status(500).json({ message: "Error fetching products", error: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { name, description, category, price, stock, discount } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    let imageUrl = product.image;
    if (req.file) {
      imageUrl = req.file.path || req.file.secure_url || product.image;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      {
        name: name || product.name,
        description: description || product.description,
        category: category || product.category,
        price: price !== undefined ? Number(price) : product.price,
        stock: stock !== undefined ? Number(stock) : product.stock,
        discount: discount !== undefined ? Number(discount) : product.discount,
        image: imageUrl,
      },
      { new: true }
    );

    res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating product", error: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const carts = await Cart.find({ "items.productId": req.params.id });
    for (const cart of carts) {
      cart.items = cart.items.filter(
        (item) => item.productId.toString() !== req.params.id
      );
      cart.totalPrice = cart.items.reduce(
        (total, item) => total + Number(item.price || 0) * Number(item.quantity || 0),
        0
      );
      await cart.save();
    }

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting product", error: error.message });
  }
};

// ===== ORDER MANAGEMENT =====
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "email firstName lastName")
      .sort({ createdAt: -1 });
    res.status(200).json({ orders, total: orders.length });
  } catch (error) {
    res.status(500).json({ message: "Error fetching orders", error: error.message });
  }
};

const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("userId", "email firstName lastName")
      .populate("items.productId");

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ message: "Error fetching order", error: error.message });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatus = ["pending", "processing", "shipped", "delivered", "cancelled"];

    if (!validStatus.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({
      message: "Order status updated",
      order,
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating order", error: error.message });
  }
};

const updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    const validStatus = ["pending", "completed", "failed"];

    if (!validStatus.includes(paymentStatus)) {
      return res.status(400).json({ message: "Invalid payment status" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.status(200).json({
      message: "Payment status updated",
      order,
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating payment status", error: error.message });
  }
};

// ===== DASHBOARD STATS =====
const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const totalRevenue = (
      await Order.aggregate([
        { $match: { paymentStatus: "completed" } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ])
    )[0]?.total || 0;

    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate("userId", "email firstName lastName");

    const ordersByStatus = await Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      stats: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue,
      },
      recentOrders,
      ordersByStatus,
    });
  } catch (error) {
    res.status(500).json({ message: "Error fetching stats", error: error.message });
  }
};

const getAllContactMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    res.status(200).json({ messages, total: messages.length });
  } catch (error) {
    res.status(500).json({ message: "Error fetching contact messages", error: error.message });
  }
};

const getAllNewsletterSubscribers = async (req, res) => {
  try {
    const subscribers = await NewsletterSubscriber.find().sort({ createdAt: -1 });
    res.status(200).json({ subscribers, total: subscribers.length });
  } catch (error) {
    res.status(500).json({ message: "Error fetching newsletter subscribers", error: error.message });
  }
};

module.exports = {
  // User routes
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  // Product routes
  createProduct,
  getAllProductsAdmin,
  updateProduct,
  deleteProduct,
  // Order routes
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  updatePaymentStatus,
  // Stats
  getDashboardStats,
  // Messages
  getAllContactMessages,
  getAllNewsletterSubscribers,
};
