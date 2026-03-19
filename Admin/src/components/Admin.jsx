import React, { useEffect, useMemo, useState } from "react";
import {
  createProduct,
  deleteProduct,
  getAllContactMessages,
  getAllOrders,
  getAllProductsAdmin,
  getAllNewsletterSubscribers,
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
  { id: "dashboard", label: "Dashboard", icon: "☯" },
  { id: "products", label: "Products", icon: "❦" },
  { id: "orders", label: "Orders", icon: "ꕥ" },
  { id: "users", label: "Users", icon: "⌘" },
  { id: "messages", label: "Messages", icon: "✉" },
];

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);
  const [newsletterSubscribers, setNewsletterSubscribers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [productForm, setProductForm] = useState(initialForm);

  const currentUser = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    if (activeTab === "dashboard") {
      loadStats();
      loadMessages();
    }
    if (activeTab === "products") loadProducts();
    if (activeTab === "orders") loadOrders();
    if (activeTab === "users") loadUsers();
    if (activeTab === "messages") loadMessages();
  }, [activeTab]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleTabSelect = (tabId) => {
    setActiveTab(tabId);
    setIsSidebarOpen(false);
  };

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

  const loadMessages = async () => {
    try {
      const [messageData, newsletterData] = await Promise.all([
        getAllContactMessages(),
        getAllNewsletterSubscribers(),
      ]);
      setContactMessages(messageData.messages || []);
      setNewsletterSubscribers(newsletterData.subscribers || []);
    } catch (err) {
      setError(err.message || "Unable to load messages.");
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
      { title: "Payments", value: payments, growth: "+26% this month", icon: "❦" },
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
      <div
        className={`sidebar-overlay ${isSidebarOpen ? "show" : ""}`}
        onClick={() => setIsSidebarOpen(false)}
      />

      <aside className={`admin-sidebar ${isSidebarOpen ? "open" : ""}`}>
        <div className="profile-mini">
          <img src="/Logo-2.png" alt="Profile" className="profile-mini-img" />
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
              onClick={() => handleTabSelect(item.id)}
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
            <button
              type="button"
              className="icon-btn menu-toggle"
              onClick={() => setIsSidebarOpen((prev) => !prev)}
            >
              MENU
            </button>
            <h2 className="brand-name">ANIME WORLD</h2>
          </div>
          <div className="top-actions">
            <button type="button" className="icon-btn" onClick={handleLogout}>↪</button>
          </div>
        </header>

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
                <p className="muted-sm">Latest admin overview</p>
                <div className="perf-metrics">
                  <div>
                    <h4>{stats?.stats?.totalUsers || 0}</h4>
                    <span>Users</span>
                  </div>
                  <div>
                    <h4>{stats?.stats?.totalProducts || 0}</h4>
                    <span>Products</span>
                  </div>
                  <div>
                    <h4>{contactMessages.length}</h4>
                    <span>Messages</span>
                  </div>
                </div>
                <div className="bars-graph">
                  {[45, 62, 53, 70, 80, 64, 67, 58].map((height, index) => (
                    <span key={index} style={{ height: `${height}%` }} />
                  ))}
                </div>
                <p className="muted-sm">Track store activity and customer outreach.</p>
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
                      fill="rgba(255,0,0,0.08)"
                      stroke="none"
                      points="0,160 40,150 80,155 120,140 160,135 200,120 240,115 280,105 320,95 360,85 400,70 440,55 480,40 480,180 0,180"
                    />
                    <polyline
                      fill="none"
                      stroke="#ff0000"
                      strokeWidth="3"
                      points="0,160 40,150 80,155 120,140 160,135 200,120 240,115 280,105 320,95 360,85 400,70 440,55 480,40"
                    />
                  </svg>
                </div>
              </article>
            </section>

            <section className="messages-grid" style={{ marginTop: "14px" }}>
              <article className="panel-card">
                <div className="panel-head">
                  <h3>Recent Messages</h3>
                  <span className="role-pill">{contactMessages.length}</span>
                </div>
                <div className="list-wrap compact-list">
                  {contactMessages.length === 0 && <p className="muted-sm">No contact messages yet.</p>}
                  {contactMessages.slice(0, 4).map((item) => (
                    <div key={item._id} className="message-card">
                      <div className="message-head">
                        <div>
                          <p className="list-title">{item.name}</p>
                          <p className="muted-sm">{item.email}</p>
                        </div>
                        <span className="message-date">{new Date(item.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="message-body">{item.message}</p>
                    </div>
                  ))}
                </div>
              </article>

              <article className="panel-card">
                <div className="panel-head">
                  <h3>Newsletter</h3>
                  <span className="role-pill">{newsletterSubscribers.length}</span>
                </div>
                <div className="list-wrap compact-list">
                  {newsletterSubscribers.length === 0 && <p className="muted-sm">No newsletter subscribers yet.</p>}
                  {newsletterSubscribers.slice(0, 6).map((item) => (
                    <div key={item._id} className="list-row">
                      <div>
                        <p className="list-title">{item.email}</p>
                        <p className="muted-sm">Subscribed on {new Date(item.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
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
                <div key={product._id} className="list-row flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.image || "/placeholder.png"}
                      alt={product.name}
                      className="w-10 h-10 object-cover rounded-md"
                    />
                    <div>
                      <p className="list-title">{product.name}</p>
                      <p className="muted-sm text-gray-500 text-sm">{product.category}</p>
                    </div>
                  </div>

                  <div className="row-actions flex gap-2">
                    <button
                      onClick={() => handleEditProduct(product)}
                      type="button"
                      className="px-3 py-1 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDeleteProduct(product._id)}
                      type="button"
                      className="px-3 py-1 text-sm bg-red-500 text-white rounded-md hover:bg-red-600"
                    >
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

        {activeTab === "messages" && (
          <section className="messages-grid">
            <article className="panel-card">
              <div className="panel-head">
                <h3>Contact Messages</h3>
                <span className="role-pill">{contactMessages.length}</span>
              </div>
              <div className="list-wrap compact-list">
                {contactMessages.length === 0 && <p className="muted-sm">No contact messages yet.</p>}
                {contactMessages.map((item) => (
                  <div key={item._id} className="message-card">
                    <div className="message-head">
                      <div>
                        <p className="list-title">{item.name}</p>
                        <p className="muted-sm">{item.email}</p>
                      </div>
                      <span className="message-date">{new Date(item.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="message-body">{item.message}</p>
                  </div>
                ))}
              </div>
            </article>

            <article className="panel-card">
              <div className="panel-head">
                <h3>Newsletter Subscribers</h3>
                <span className="role-pill">{newsletterSubscribers.length}</span>
              </div>
              <div className="list-wrap compact-list">
                {newsletterSubscribers.length === 0 && <p className="muted-sm">No newsletter subscribers yet.</p>}
                {newsletterSubscribers.map((item) => (
                  <div key={item._id} className="list-row">
                    <div>
                      <p className="list-title">{item.email}</p>
                      <p className="muted-sm">Subscribed on {new Date(item.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </article>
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
