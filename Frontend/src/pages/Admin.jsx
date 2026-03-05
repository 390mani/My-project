import React, { useEffect, useState } from "react";
import {
  createProduct,
  deleteProduct,
  getAllOrders,
  getAllProductsAdmin,
  getAllUsers,
  getDashboardStats,
  updateOrderStatus,
  updateProduct,
} from "../api";

const initialForm = {
  name: "",
  description: "",
  category: "",
  price: "",
  stock: "",
  image: null,
  imagePreview: "",
  discount: "",
};

const tabs = ["dashboard", "products", "orders", "users"];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [productForm, setProductForm] = useState(initialForm);

  useEffect(() => {
    if (activeTab === "dashboard") loadStats();
    if (activeTab === "products") loadProducts();
    if (activeTab === "orders") loadOrders();
    if (activeTab === "users") loadUsers();
  }, [activeTab]);

  const loadStats = async () => {
    try {
      const res = await getDashboardStats();
      setStats(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard stats");
    }
  };

  const loadProducts = async () => {
    try {
      const res = await getAllProductsAdmin();
      setProducts(res.data.products || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load products");
    }
  };

  const loadOrders = async () => {
    try {
      const res = await getAllOrders();
      setOrders(res.data.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load orders");
    }
  };

  const loadUsers = async () => {
    try {
      const res = await getAllUsers();
      setUsers(res.data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users");
    }
  };

  const resetForm = () => {
    setEditingProduct(null);
    setProductForm(initialForm);
  };

  const handleProductInputChange = (e) => {
    const { name, value } = e.target;
    setProductForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleProductImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProductForm((prev) => ({
      ...prev,
      image: file,
      imagePreview: URL.createObjectURL(file),
    }));
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const formData = new FormData();
      Object.entries(productForm).forEach(([key, value]) => {
        if (key === "imagePreview") return;
        if (key === "image" && !value) return;
        if (value !== "" && value !== null) formData.append(key, value);
      });

      if (editingProduct) {
        await updateProduct(editingProduct._id, formData);
        setMessage("Product updated successfully.");
      } else {
        await createProduct(formData);
        setMessage("Product created successfully.");
      }

      resetForm();
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Error saving product");
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name || "",
      description: product.description || "",
      category: product.category || "",
      price: product.price ?? "",
      stock: product.stock ?? "",
      image: null,
      imagePreview: product.image || "",
      discount: product.discount ?? "",
    });
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await deleteProduct(id);
      setMessage("Product deleted.");
      loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Error deleting product");
    }
  };

  const handleUpdateOrder = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      loadOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Error updating order");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>

        <div className="flex gap-4 mb-8 border-b overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-semibold ${
                activeTab === tab
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-600"
              }`}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>

        {message && <div className="mb-4 p-3 rounded bg-green-100 text-green-800">{message}</div>}
        {error && <div className="mb-4 p-3 rounded bg-red-100 text-red-800">{error}</div>}

        {activeTab === "dashboard" && stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Stat title="Users" value={stats.stats.totalUsers} />
            <Stat title="Products" value={stats.stats.totalProducts} />
            <Stat title="Orders" value={stats.stats.totalOrders} />
            <Stat title="Revenue" value={`$${stats.stats.totalRevenue}`} />
          </div>
        )}

        {activeTab === "products" && (
          <div>
            <form
              onSubmit={handleSaveProduct}
              className="bg-white p-8 rounded-lg shadow-lg mb-8 border-l-4 border-blue-600"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  {editingProduct ? "Edit Product" : "Add New Product"}
                </h2>
                {editingProduct && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 font-semibold transition"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                <Field
                  label="Product Name"
                  name="name"
                  value={productForm.name}
                  onChange={handleProductInputChange}
                  required
                />
                <Field
                  label="Category"
                  name="category"
                  value={productForm.category}
                  onChange={handleProductInputChange}
                  required
                />
                <Field
                  label="Discount (%)"
                  name="discount"
                  type="number"
                  value={productForm.discount}
                  onChange={handleProductInputChange}
                />
                <Field
                  label="Price"
                  name="price"
                  type="number"
                  step="0.01"
                  value={productForm.price}
                  onChange={handleProductInputChange}
                  required
                />
                <Field
                  label="Stock"
                  name="stock"
                  type="number"
                  value={productForm.stock}
                  onChange={handleProductInputChange}
                  required
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  name="description"
                  value={productForm.description}
                  onChange={handleProductInputChange}
                  required
                  rows="4"
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Product Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProductImageChange}
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
                {productForm.imagePreview && (
                  <img
                    src={productForm.imagePreview}
                    alt="Preview"
                    className="w-full h-48 object-cover rounded-lg border"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
              >
                {loading ? "Saving..." : editingProduct ? "Update Product" : "Create Product"}
              </button>
            </form>

            <div className="bg-white rounded-lg shadow">
              {(products || []).map((p) => (
                <div key={p._id} className="flex justify-between p-4 border-b">
                  <span>{p.name}</span>
                  <div className="flex gap-3">
                    <button onClick={() => handleEditProduct(p)} className="text-blue-600">
                      Edit
                    </button>
                    <button onClick={() => handleDeleteProduct(p._id)} className="text-red-600">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div className="bg-white rounded-lg shadow">
            {(orders || []).map((o) => (
              <div key={o._id} className="p-4 border-b flex justify-between items-center gap-3">
                <div>
                  <p>{o.userId?.email}</p>
                  <p className="text-xs text-gray-500">Total: ${o.totalAmount}</p>
                </div>
                <select
                  value={o.status}
                  onChange={(e) => handleUpdateOrder(o._id, e.target.value)}
                  className="border px-2 py-1 rounded"
                >
                  <option value="pending">pending</option>
                  <option value="processing">processing</option>
                  <option value="shipped">shipped</option>
                  <option value="delivered">delivered</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
            ))}
          </div>
        )}

        {activeTab === "users" && (
          <div className="bg-white rounded-lg shadow">
            {(users || []).map((u) => (
              <div key={u._id} className="p-4 border-b">
                {u.email} - {u.role}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const Stat = ({ title, value }) => (
  <div className="bg-white rounded-lg shadow p-6">
    <h3 className="text-gray-600">{title}</h3>
    <p className="text-3xl font-bold">{value}</p>
  </div>
);

const Field = ({ label, ...props }) => (
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
    <input
      {...props}
      className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
    />
  </div>
);
