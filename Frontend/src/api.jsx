import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:4012";

const api = axios.create({
  baseURL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;
  if (token) {
    config.headers = {
      ...(config.headers || {}),
      Authorization: `Bearer ${token}`,
    };
  }
  return config;
});

// Auth
export const signupUser = (userData) => api.post("/api/auth/signup", userData);
export const loginUser = (credentials) => api.post("/api/auth/login", credentials);
export const logoutUser = () => api.delete("/api/auth/logout");
export const getProfile = () => api.get("/api/auth/profile");
export const updateProfile = (userData) => api.put("/api/auth/profile", userData);

// Public product APIs
export const getProducts = (params = {}) => api.get("/api/products", { params });
export const getProductById = (id) => api.get(`/api/products/${id}`);
export const getProductsByCategory = (category) =>
  api.get(`/api/products/category/${category}`);
export const submitContactMessage = (payload) => api.post("/api/contact", payload);
export const subscribeNewsletter = (payload) => api.post("/api/contact/newsletter", payload);

// Cart APIs
export const getCart = () => api.get("/api/cart");
export const addToCart = (productId, quantity = 1) =>
  api.post("/api/cart/add", { productId, quantity });
export const removeFromCart = (productId) =>
  api.post("/api/cart/remove", { productId });
export const updateCartItem = (productId, quantity) =>
  api.put("/api/cart/update", { productId, quantity });
export const clearCart = () => api.post("/api/cart/clear");

// Order APIs (user)
export const createOrder = (payload) => api.post("/api/orders", payload);
export const getUserOrders = () => api.get("/api/orders");
export const getOrder = (id) => api.get(`/api/orders/${id}`);
export const cancelOrder = (id) => api.post(`/api/orders/${id}/cancel`);

// Admin APIs
export const getAllUsers = () => api.get("/api/admin/users");
export const getUserByIdAdmin = (id) => api.get(`/api/admin/users/${id}`);
export const updateUserAdmin = (id, userData) =>
  api.put(`/api/admin/users/${id}`, userData);
export const deleteUserAdmin = (id) => api.delete(`/api/admin/users/${id}`);

export const createProduct = (productData) =>
  api.post("/api/admin/products", productData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const getAllProductsAdmin = () => api.get("/api/admin/products");
export const updateProduct = (id, productData) =>
  api.put(`/api/admin/products/${id}`, productData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const deleteProduct = (id) => api.delete(`/api/admin/products/${id}`);

export const getAllOrders = () => api.get("/api/admin/orders");
export const getOrderByIdAdmin = (id) => api.get(`/api/admin/orders/${id}`);
export const updateOrderStatus = (id, status) =>
  api.put(`/api/admin/orders/${id}/status`, { status });
export const updatePaymentStatus = (id, paymentStatus) =>
  api.put(`/api/admin/orders/${id}/payment`, { paymentStatus });

export const getDashboardStats = () => api.get("/api/admin/dashboard");

export default api;
