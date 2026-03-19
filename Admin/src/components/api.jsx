const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4012";

const getHeaders = (isForm = false) => {
  const token = localStorage.getItem("token");
  const headers = {};
  if (!isForm) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

const request = async (path, options = {}) => {
  const response = await fetch(`${BASE_URL}${path}`, {
    credentials: "include",
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
};

export const getDashboardStats = () => request("/api/admin/dashboard");
export const getAllProductsAdmin = () => request("/api/admin/products");
export const getAllOrders = () => request("/api/admin/orders");
export const getAllUsers = () => request("/api/admin/users");
export const getAllContactMessages = () => request("/api/admin/messages");
export const getAllNewsletterSubscribers = () => request("/api/admin/newsletter");

export const createProduct = (formData) =>
  request("/api/admin/products", {
    method: "POST",
    headers: getHeaders(true),
    body: formData,
  });

export const updateProduct = (id, formData) =>
  request(`/api/admin/products/${id}`, {
    method: "PUT",
    headers: getHeaders(true),
    body: formData,
  });

export const deleteProduct = (id) =>
  request(`/api/admin/products/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });

export const updateOrderStatus = (id, status) =>
  request(`/api/admin/orders/${id}/status`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify({ status }),
  });

export const loginAdmin = (email, password) =>
  request("/api/auth/login", {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ email, password }),
  });

export const getProfile = () => request("/api/auth/profile");

export const logout = () =>
  request("/api/auth/logout", {
    method: "DELETE",
    headers: getHeaders(),
  });
