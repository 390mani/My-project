import React, { useEffect, useMemo, useState } from "react";
import {
  createProduct,
  deleteProduct,
  getAllOrders,
  getAllProductsAdmin,
  getAllUsers,
  getDashboardStats,
  logout,
  updateOrderStatus,
  updateProduct,
} from "./api";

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

const sidebarItems = [
  { id: "dashboard", label: "Dashboard", icon: "⌂" },
  { id: "layouts", label: "Page Layouts", icon: "▦" },
  { id: "sidebar", label: "Sidebar Layouts", icon: "☰" },
  { id: "basic", label: "Basic UI Elements", icon: "◌" },
  { id: "advanced", label: "Advanced UI", icon: "▤" },
  { id: "popups", label: "Popups", icon: "◫" },
  { id: "notifications", label: "Notifications", icon: "⌁" },
  { id: "icons", label: "Icons", icon: "◍" },
  { id: "forms", label: "Forms", icon: "☷" },
  { id: "products", label: "Products", icon: "□" },
  { id: "orders", label: "Orders", icon: "▤" },
  { id: "users", label: "User Pages", icon: "◉" },
];

const AdminPanel = () => {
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

  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    if (activeTab === "dashboard") loadStats();
    if (activeTab === "products") loadProducts();
    if (activeTab === "orders") loadOrders();
    if (activeTab === "users") loadUsers();
  }, [activeTab]);

  const loadStats = async () => {
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadProducts = async () => {
    try {
      const data = await getAllProductsAdmin();
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadOrders = async () => {
    try {
      const data = await getAllOrders();
      setOrders(data.orders || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const loadUsers = async () => {
    try {
      const data = await getAllUsers();
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const resetForm = () => {
    setEditingProduct(null);
    setProductForm(initialForm);
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setProductForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setProductForm((prev) => ({
      ...prev,
      image: file,
      imagePreview: URL.createObjectURL(file),
    }));
  };

  const handleSaveProduct = async (event) => {
    event.preventDefault();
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
      setError(err.message || "Unable to save product.");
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
      setError(err.message || "Unable to delete product.");
    }
  };

  const handleUpdateOrderStatus = async (id, status) => {
    try {
      await updateOrderStatus(id, status);
      loadOrders();
    } catch (err) {
      setError(err.message || "Unable to update order status.");
    }
  };

  const metricCards = useMemo(() => {
    const totalOrders = stats?.stats?.totalOrders || 0;
    const totalRevenue = Number(stats?.stats?.totalRevenue || 0);
    const payments = `$${totalRevenue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
    const revenue = `$${Math.round(totalRevenue / Math.max(totalOrders || 1, 1))}`;
    return [
      { title: "Payments", value: payments, growth: "+26% this month", icon: "▣" },
      { title: "Revenue", value: revenue, growth: "+36% last month", icon: "$" },
      { title: "Total Orders", value: String(totalOrders), growth: "+16% last month", icon: "⛟" },
    ];
  }, [stats]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // Cleanup on client is enough if request fails.
    }
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="profile-mini">
          <img
            src="/Logo-2.png"
            alt="Profile"
            className="profile-mini-img"
          />
          <div>
            <p className="profile-mini-name">
              {currentUser?.firstName || "Danny"} {currentUser?.lastName || "Reeves"}
            </p>
            <p className="profile-mini-mail">{currentUser?.email || "admin@aqua-ui.com"}</p>
          </div>
        </div>

        <nav className="side-menu">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              className={`side-menu-item ${activeTab === item.id ? "active" : ""}`}
              onClick={() => setActiveTab(item.id)}
              type="button"
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      <main className="admin-main-area">
        <header className="dashboard-topbar">
          <div className="brand-left">
            <span className="menu-icon">☰</span>
            <h2 className="brand-name">ANIME WORLD</h2>
          </div>
          <div className="top-actions">
            <input className="search-input" placeholder="Search" />
            <button type="button" className="icon-btn">◌</button>
            <button type="button" className="icon-btn">✉</button>
            <button type="button" className="icon-btn" onClick={handleLogout}>↪</button>
          </div>
        </header>

        <div className="page-intro">
          <p>This is your dashboard</p>
          <h1>Hello {currentUser?.firstName || "Walker"}</h1>
        </div>

        {message && <div className="alert success">{message}</div>}
        {error && <div className="alert error">{error}</div>}

        {activeTab === "dashboard" && (
          <>
            <section className="metrics-row">
              {metricCards.map((card) => (
                <article className="metric-card" key={card.title}>
                  <div className="metric-icon">{card.icon}</div>
                  <div>
                    <p className="metric-title">{card.title}</p>
                    <h3 className="metric-value">{card.value}</h3>
                    <p className="metric-growth">{card.growth}</p>
                  </div>
                </article>
              ))}
            </section>

            <section className="dashboard-grid">
              <article className="panel-card">
                <div className="panel-head">
                  <h3>Performance</h3>
                </div>
                <p className="muted-sm">Do you know the latest update of 2026</p>
                <div className="perf-metrics">
                  <div>
                    <h4>{stats?.stats?.totalUsers || 0}</h4>
                    <span>Users</span>
                  </div>
                  <div>
                    <h4>{stats?.stats?.totalProducts || 0}</h4>
                    <span>Products</span>
                  </div>
                </div>
                <div className="bars-graph">
                  {[45, 62, 53, 70, 80, 64, 67, 58].map((height, index) => (
                    <span key={index} style={{ height: `${height}%` }} />
                  ))}
                </div>
                <p className="muted-sm">Balance in account month profit</p>
              </article>

              <article className="panel-card sales-card">
                <div className="panel-head">
                  <h3>Sales Overview</h3>
                  <h2 className="sales-amount">
                    ${Number(stats?.stats?.totalRevenue || 0).toLocaleString()}
                  </h2>
                </div>
                <div className="line-chart-wrap">
                  <svg viewBox="0 0 480 180" className="line-chart" preserveAspectRatio="none">
                    <polyline
                      fill="rgba(17,190,166,0.08)"
                      stroke="none"
                      points="0,140 40,120 80,150 120,90 160,110 200,70 240,85 280,95 320,60 360,80 400,65 440,98 480,90 480,180 0,180"
                    />
                    <polyline
                      fill="none"
                      stroke="#11bea6"
                      strokeWidth="3"
                      points="0,140 40,120 80,150 120,90 160,110 200,70 240,85 280,95 320,60 360,80 400,65 440,98 480,90"
                    />
                  </svg>
                </div>
              </article>
            </section>
          </>
        )}

        {activeTab === "products" && (
          <section className="panel-card">
            <h3 className="section-title">{editingProduct ? "Edit Product" : "Add Product"}</h3>
            <form onSubmit={handleSaveProduct} className="admin-form-grid">
              <InputField label="Product Name" name="name" value={productForm.name} onChange={handleInputChange} required />
              <InputField label="Category" name="category" value={productForm.category} onChange={handleInputChange} required />
              <InputField label="Price" name="price" type="number" value={productForm.price} onChange={handleInputChange} required />
              <InputField label="Stock" name="stock" type="number" value={productForm.stock} onChange={handleInputChange} required />
              <InputField label="Discount" name="discount" type="number" value={productForm.discount} onChange={handleInputChange} />
              <div>
                <label>Image</label>
                <input type="file" accept="image/*" onChange={handleImageChange} />
              </div>
              <div className="full-width">
                <label>Description</label>
                <textarea
                  name="description"
                  value={productForm.description}
                  onChange={handleInputChange}
                  rows="3"
                  required
                />
              </div>
              <div className="full-width">
                <button type="submit" className="primary-btn" disabled={loading}>
                  {loading ? "Saving..." : editingProduct ? "Update Product" : "Create Product"}
                </button>
                {editingProduct && (
                  <button type="button" className="secondary-btn" onClick={resetForm}>
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>

            <div className="list-wrap">
              {products.map((product) => (
                <div key={product._id} className="list-row">
                  <div>
                    <p className="list-title">{product.name}</p>
                    <p className="muted-sm">{product.category}</p>
                  </div>
                  <div className="row-actions">
                    <button onClick={() => handleEditProduct(product)} type="button">Edit</button>
                    <button onClick={() => handleDeleteProduct(product._id)} type="button" className="danger">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === "orders" && (
          <section className="panel-card">
            <h3 className="section-title">Orders</h3>
            <div className="list-wrap">
              {orders.map((order) => (
                <div key={order._id} className="list-row">
                  <div>
                    <p className="list-title">{order.userId?.email || "Unknown user"}</p>
                    <p className="muted-sm">Total: ${order.totalAmount}</p>
                  </div>
                  <select
                    value={order.status}
                    onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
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
          </section>
        )}

        {activeTab === "users" && (
          <section className="panel-card">
            <h3 className="section-title">Users</h3>
            <div className="list-wrap">
              {users.map((user) => (
                <div key={user._id} className="list-row">
                  <div>
                    <p className="list-title">{user.email}</p>
                    <p className="muted-sm">{user.firstName} {user.lastName}</p>
                  </div>
                  <span className="role-pill">{user.role}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {!["dashboard", "products", "orders", "users"].includes(activeTab) && (
          <section className="panel-card">
            <h3 className="section-title">Coming Soon</h3>
            <p className="muted-sm">This module is a placeholder in this dashboard model.</p>
          </section>
        )}
      </main>
    </div>
  );
};

const InputField = ({ label, ...props }) => (
  <div>
    <label>{label}</label>
    <input {...props} />
  </div>
);

export default AdminPanel;
