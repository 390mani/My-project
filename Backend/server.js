const express = require("express");
const connectDb = require("./config/configDb");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
require("dotenv").config();

const app = express();
connectDb();

const defaultOrigins = ["http://localhost:5173", "http://localhost:5174"];
const envOrigins = (process.env.FRONTEND_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = [...new Set([...defaultOrigins, ...envOrigins])];

app.use(express.json());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS origin not allowed"));
    },
    credentials: true,
  })
);
app.use(cookieParser());

// Serve local uploads when using disk storage
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API routers
app.use("/api/auth", require("./router/authRoutes"));
app.use("/api/products", require("./router/productRoutes"));
app.use("/api/cart", require("./router/cartRoutes"));
app.use("/api/orders", require("./router/orderRoutes"));
app.use("/api/contact", require("./router/contactRoutes"));
app.use("/api/admin", require("./router/adminRoutes"));

const PORT = process.env.PORT || 4012;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});



