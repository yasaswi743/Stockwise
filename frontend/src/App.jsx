import { useEffect, useRef, useState } from "react";
import API from "./services/api";
import "./App.css";

function App() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [showLowStock, setShowLowStock] = useState(false);
    const [sortBy, setSortBy] = useState("name");
    const [toast, setToast] = useState(null);
    const toastTimer = useRef(null);
    const [activeTab, setActiveTab] = useState("dashboard");
    const [showNotifications, setShowNotifications] = useState(false);
    const [fetchError, setFetchError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
const [deletingId, setDeletingId] = useState(null);
    const showToast = (message, type = "success") => {
        setToast({ message, type });

        clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => {
            setToast(null);
        }, 3000);
    };

    const emptyForm = {
        name: "",
        category: "",
        price: "",
        quantity: "",
        minStockLevel: 5
    };

    const [formData, setFormData] = useState(emptyForm);

    // Fetch products
    const fetchProducts = async () => {
    try {
        setFetchError("");

        const response = await API.get("/products");
        setProducts(response.data);

    } catch (error) {
        console.error("Failed to fetch products:", error);

        setFetchError(
            "Unable to load inventory. Please check your connection and try again."
        );

    } finally {
        setLoading(false);
    }
};

useEffect(() => {
    return () => {
        if (toastTimer.current) {
            clearTimeout(toastTimer.current);
        }
    };
}, []);

    // Handle form inputs
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Add or update product
    const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);

    const wasEditing = Boolean(editingId);

    const data = {
        ...formData,
        price: Number(formData.price),
        quantity: Number(formData.quantity),
        minStockLevel: Number(formData.minStockLevel)
    };

    try {
        if (wasEditing) {
            await API.put(`/products/${editingId}`, data);
        } else {
            await API.post("/products", data);
        }

        setFormData(emptyForm);
        setEditingId(null);
        await fetchProducts();

        showToast(
            wasEditing
                ? "Product updated successfully!"
                : "Product added successfully!"
        );

    } catch (error) {
        showToast(
            error.response?.data?.message || "Operation failed",
            "error"
        );
    } finally {
        setIsSubmitting(false);
    }
};
    // Edit product
    const handleEdit = (product) => {
        setEditingId(product._id);

        setFormData({
            name: product.name,
            category: product.category,
            price: product.price,
            quantity: product.quantity,
            minStockLevel: product.minStockLevel ?? 5
        });

        document.getElementById("add-product")?.scrollIntoView({
            behavior: "smooth"
        });

        setActiveTab("add-product");
    };

    // Delete product
    const handleDelete = async (id) => {
    if (deletingId) return;

    const confirmed = window.confirm(
        "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setDeletingId(id);

    try {
        await API.delete(`/products/${id}`);
        showToast("Product deleted successfully", "success");
        await fetchProducts();
    } catch (error) {
        showToast(
            error.response?.data?.message || "Failed to delete product",
            "error"
        );
    } finally {
        setDeletingId(null);
    }
};

    // Stock status
    const getStockStatus = (product) => {
        if (Number(product.quantity) === 0) return "Out of Stock";

        if (
            Number(product.quantity) <=
            Number(product.minStockLevel ?? 5)
        ) {
            return "Low Stock";
        }

        return "In Stock";
    };

    // Search, filter and sort
    const filteredProducts = products
        .filter(product => {
            const matchesSearch =
                product.name.toLowerCase().includes(search.toLowerCase()) ||
                product.category.toLowerCase().includes(search.toLowerCase());

            const matchesCategory =
                categoryFilter === "All" ||
                product.category === categoryFilter;

            const matchesLowStock =
                !showLowStock ||
                Number(product.quantity) <=
                Number(product.minStockLevel ?? 5);

            return matchesSearch && matchesCategory && matchesLowStock;
        })
        .sort((a, b) => {
            switch (sortBy) {
                case "price-low":
                    return a.price - b.price;

                case "price-high":
                    return b.price - a.price;

                case "quantity-low":
                    return a.quantity - b.quantity;

                case "quantity-high":
                    return b.quantity - a.quantity;

                case "name":
                    return a.name.localeCompare(b.name);

                default:
                    return 0;
            }
        });

    // Dashboard calculations
    const totalProducts = products.length;

    const totalStock = products.reduce(
        (total, p) => total + Number(p.quantity), 0
    );

    const lowStockCount = products.filter(
        p =>
            Number(p.quantity) > 0 &&
            Number(p.quantity) <= Number(p.minStockLevel ?? 5)
    ).length;

    const outOfStockCount = products.filter(
        p => Number(p.quantity) === 0
    ).length;

    const inventoryValue = products.reduce(
        (total, p) =>
            total + Number(p.price) * Number(p.quantity), 0
    );

    const categoryCount = [
        ...new Set(products.map(p => p.category))
    ].length;

    const categorySummary = Object.entries(
        products.reduce((acc, product) => {
            acc[product.category] = (acc[product.category] || 0) + 1;
            return acc;
        }, {})
    );

    return (
        <div className="dashboard-layout">

            {/* TOAST */}
            {toast && (
                <div className={`toast-message ${toast.type}`}>
                    <span className="toast-icon">
                        {toast.type === "success" ? "✓" : "!"}
                    </span>

                    <span>{toast.message}</span>

                    <button onClick={() => setToast(null)}>
                        ×
                    </button>
                </div>
            )}

            {/* SIDEBAR */}
            <aside className="sidebar">

                <div className="brand">
                    <div className="brand-icon">S</div>
                    <div>
                        <h2>StockWise</h2>
                        <span>INVENTORY SYSTEM</span>
                    </div>
                </div>

                <div className="sidebar-label">WORKSPACE</div>

                <nav className="sidebar-nav">

                    <a
                        href="#dashboard"
                        className={`nav-link ${activeTab === "dashboard" ? "active" : ""}`}
                        onClick={() => setActiveTab("dashboard")}
                    >
                        <span>▦</span> Dashboard
                    </a>

                    <a
                        href="#inventory"
                        className={`nav-link ${activeTab === "inventory" ? "active" : ""}`}
                        onClick={() => setActiveTab("inventory")}
                    >
                        <span>▤</span> Inventory
                    </a>

                    <a
                        href="#add-product"
                        className={`nav-link ${activeTab === "add-product" ? "active" : ""}`}
                        onClick={() => setActiveTab("add-product")}
                    >
                        <span>＋</span> Add Product
                    </a>

                </nav>

                <div className="sidebar-label">OVERVIEW</div>

                <div className="sidebar-info">
                    <div className="sidebar-info-icon">!</div>
                    <div>
                        <strong>Stock Alerts</strong>
                        <p>{lowStockCount + outOfStockCount} products need attention</p>
                    </div>
                </div>

                <div className="sidebar-bottom">
                    <div className="profile-avatar">SW</div>
                    <div>
                        <strong>Inventory Admin</strong>
                        <span>Administrator</span>
                    </div>
                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="main-content">

                {/* TOP BAR */}
                <header className="topbar">

                    <div>
                        <span className="breadcrumb">Workspace / Dashboard</span>
                        <h1>Dashboard Overview</h1>
                    </div>

                    <div className="topbar-right">

                        {/* NOTIFICATIONS */}
                        <div className="notification-wrapper">

                            <button
                                className="notification-bell"
                                title="Stock Alerts"
                                onClick={() => setShowNotifications(!showNotifications)}
                            >
                                🔔

                                {(lowStockCount + outOfStockCount) > 0 && (
                                    <span className="notification-count">
                                        {lowStockCount + outOfStockCount}
                                    </span>
                                )}
                            </button>

                            {showNotifications && (
                                <div className="notification-panel">
                                    <h3>Stock Alerts</h3>

                                    {products.filter(
                                        p =>
                                            Number(p.quantity) === 0 ||
                                            Number(p.quantity) <= Number(p.minStockLevel ?? 5)
                                    ).length === 0 ? (
                                        <p className="no-notifications">
                                            All products are sufficiently stocked.
                                        </p>
                                    ) : (
                                        products
                                            .filter(
                                                p =>
                                                    Number(p.quantity) === 0 ||
                                                    Number(p.quantity) <= Number(p.minStockLevel ?? 5)
                                            )
                                            .map(product => (
                                                <div
                                                    className="notification-item"
                                                    key={product._id}
                                                >
                                                    <strong>{product.name}</strong>
                                                    <span>
                                                        {Number(product.quantity) === 0
                                                            ? "Out of stock"
                                                            : `Only ${product.quantity} units left`}
                                                    </span>
                                                </div>
                                            ))
                                    )}
                                </div>
                            )}

                        </div>

                        {/* PROFILE */}
                        <div className="profile-section">
                            <div className="profile-info">
                                <div className="profile-name">Admin</div>
                                <div className="profile-role">Stock Manager</div>
                            </div>

                            <div className="topbar-avatar">SW</div>
                        </div>

                    </div>
                </header>

                {/* DASHBOARD */}
                <section id="dashboard" className="dashboard-section">

                    <div className="welcome-section">
                        <div>
                            <h2>Welcome back!</h2>
                            <p>Here's what's happening with your inventory today.</p>
                        </div>

                        <a href="#add-product" className="primary-link">
                            + Add New Product
                        </a>
                    </div>

                    {/* STATISTICS */}
                    <div className="stats-grid">

                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Total Products</span>
                                <div className="stat-icon blue">▦</div>
                            </div>
                            <h2>{totalProducts}</h2>
                            <p>Products in your inventory</p>
                        </div>

                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Total Stock Units</span>
                                <div className="stat-icon purple">▤</div>
                            </div>
                            <h2>{totalStock}</h2>
                            <p>Units currently available</p>
                        </div>

                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Low Stock Items</span>
                                <div className="stat-icon orange">!</div>
                            </div>
                            <h2>{lowStockCount}</h2>
                            <p>Products below minimum level</p>
                        </div>

                        <div className="stat-card">
                            <div className="stat-top">
                                <span>Out of Stock</span>
                                <div className="stat-icon red">×</div>
                            </div>
                            <h2>{outOfStockCount}</h2>
                            <p>Products requiring restock</p>
                        </div>

                    </div>

                    {/* OVERVIEW PANELS */}
                    <div className="overview-grid">

                        {/* INVENTORY VALUATION */}
                        <div className="overview-card value-card">

                            <div className="panel-heading">
                                <div>
                                    <h3>Inventory Valuation</h3>
                                    <p>Total value of available stock</p>
                                </div>

                                <span className="panel-icon">₹</span>
                            </div>

                            <h2>
                                ₹{inventoryValue.toLocaleString("en-IN", {
                                    maximumFractionDigits: 2
                                })}
                            </h2>

                            <div className="valuation-footer">
                                <span>{categoryCount} product categories</span>
                                <span>{totalProducts} products</span>
                            </div>

                        </div>

                        {/* STOCK HEALTH */}
                        <div className="overview-card health-card">

                            <div className="panel-heading">
                                <div>
                                    <h3>Stock Health</h3>
                                    <p>Current inventory status</p>
                                </div>
                            </div>

                            <div className="health-bar">

                                <div
                                    className="health-in"
                                    style={{
                                        width: `${totalProducts ? products.filter(p => Number(p.quantity) > Number(p.minStockLevel ?? 5)).length / totalProducts * 100 : 0}%`
                                    }}
                                ></div>

                                <div
                                    className="health-low"
                                    style={{
                                        width: `${totalProducts ? lowStockCount / totalProducts * 100 : 0}%`
                                    }}
                                ></div>

                                <div
                                    className="health-out"
                                    style={{
                                        width: `${totalProducts ? outOfStockCount / totalProducts * 100 : 0}%`
                                    }}
                                ></div>

                            </div>

                            <div className="health-legend">
                                <span><i className="dot green"></i> In Stock</span>
                                <span><i className="dot yellow"></i> Low Stock</span>
                                <span><i className="dot red-dot"></i> Out of Stock</span>
                            </div>

                        </div>

                        {/* CATEGORY OVERVIEW - FIXED AS A SEPARATE CARD */}
                        <div className="overview-card category-card">

                            <div className="panel-heading">
                                <div>
                                    <h3>Category Overview</h3>
                                    <p>Products across categories</p>
                                </div>

                                <span className="panel-icon">▦</span>
                            </div>

                            <div className="category-list">

                                {categorySummary.length === 0 ? (
                                    <p className="category-empty">
                                        No categories available yet.
                                    </p>
                                ) : (
                                    categorySummary.map(([category, count]) => (
                                        <div className="category-item" key={category}>

                                            <div className="category-item-info">
                                                <span>{category}</span>
                                                <strong>{count}</strong>
                                            </div>

                                            <div className="category-track">
                                                <div
                                                    className="category-fill"
                                                    style={{
                                                        width: `${totalProducts ? (count / totalProducts) * 100 : 0}%`
                                                    }}
                                                ></div>
                                            </div>

                                        </div>
                                    ))
                                )}

                            </div>

                        </div>

                    </div>
                </section>

                {/* ADD PRODUCT */}
                <section id="add-product" className="content-panel">

                    <div className="section-heading">
                        <div>
                            <h2>{editingId ? "Update Product" : "Add New Product"}</h2>
                            <p>Enter product information to manage your inventory.</p>
                        </div>

                        {editingId && (
                            <span className="editing-label">EDITING MODE</span>
                        )}
                    </div>

                    <form onSubmit={handleSubmit} className="product-form">

                        <div className="form-field">
                            <label>Product Name</label>
                            <input
                                name="name"
                                placeholder="Enter product name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Category</label>
                            <input
                                name="category"
                                placeholder="Enter category"
                                value={formData.category}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Unit Price (₹)</label>
                            <input
                                name="price"
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="Enter price"
                                value={formData.price}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Available Quantity</label>
                            <input
                                name="quantity"
                                type="number"
                                min="0"
                                step="1"
                                placeholder="Enter quantity"
                                value={formData.quantity}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label>Minimum Stock Level</label>
                            <input
                                name="minStockLevel"
                                type="number"
                                min="0"
                                step="1"
                                placeholder="Minimum stock"
                                value={formData.minStockLevel}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-actions">

                            <button
    type="submit"
    className="submit-btn"
    disabled={isSubmitting}
>
    {isSubmitting
        ? "Saving..."
        : editingId
            ? "Save Changes"
            : "+ Add Product"}
</button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={() => {
                                        setEditingId(null);
                                        setFormData(emptyForm);
                                    }}
                                >
                                    Cancel
                                </button>
                            )}

                        </div>

                    </form>
                </section>

                {/* INVENTORY */}
                <section id="inventory" className="content-panel inventory-panel">

                    <div className="section-heading inventory-heading">
                        <div>
                            <h2>Product Inventory</h2>
                            <p>Manage, search and monitor all your products.</p>
                        </div>

                        <span className="product-count">
                            {filteredProducts.length} Products
                        </span>
                    </div>

                    {/* TOOLBAR */}
                    <div className="toolbar">

                        <div className="search-box">
                            <span>⌕</span>
                            <input
                                placeholder="Search products or categories..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            value={categoryFilter}
                            onChange={e => setCategoryFilter(e.target.value)}
                        >
                            <option value="All">All Categories</option>

                            {[...new Set(products.map(p => p.category))].map(category => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>

                        <select
                            value={sortBy}
                            onChange={e => setSortBy(e.target.value)}
                        >
                            <option value="name">Sort by Name</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                            <option value="quantity-low">Quantity: Low to High</option>
                            <option value="quantity-high">Quantity: High to Low</option>
                        </select>

                        <label className="low-stock-filter">
                            <input
                                type="checkbox"
                                checked={showLowStock}
                                onChange={e => setShowLowStock(e.target.checked)}
                            />
                            Low stock only
                        </label>

                    </div>

                    {loading ? (
                        <div className="empty-state">Loading inventory...</div>
                    ) : (
                        <div className="table-wrapper">

                            <table>
                                <thead>
                                    <tr>
                                        <th>PRODUCT</th>
                                        <th>CATEGORY</th>
                                        <th>UNIT PRICE</th>
                                        <th>QUANTITY</th>
                                        <th>MIN. LEVEL</th>
                                        <th>STATUS</th>
                                        <th>ACTIONS</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredProducts.map(product => (
                                        <tr key={product._id}>

                                            <td>
                                                <div className="product-name-cell">
                                                    <div className="product-avatar">
                                                        {product.name.charAt(0).toUpperCase()}
                                                    </div>

                                                    <strong>{product.name}</strong>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="category-tag">
                                                    {product.category}
                                                </span>
                                            </td>

                                            <td>
                                                ₹{Number(product.price).toLocaleString("en-IN")}
                                            </td>

                                            <td>
                                                <strong>{product.quantity}</strong>
                                            </td>

                                            <td>{product.minStockLevel ?? 5}</td>

                                            <td>
                                                <span className={`stock-status ${
                                                    getStockStatus(product)
                                                        .toLowerCase()
                                                        .replaceAll(" ", "-")
                                                }`}>
                                                    {getStockStatus(product)}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="action-buttons">

                                                    <button
                                                        className="edit-btn"
                                                        onClick={() => handleEdit(product)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
    className="delete-btn"
    onClick={() => handleDelete(product._id)}
    disabled={deletingId === product._id}
>
    {deletingId === product._id ? "Deleting..." : "Delete"}
</button>

                                                </div>
                                            </td>

                                        </tr>
                                    ))}

                                   {fetchError && (
    <tr>
        <td colSpan="7" className="no-products">
            <div className="error-message">
                <p>{fetchError}</p>
                <button type="button" onClick={fetchProducts}>
                    Retry
                </button>
            </div>
        </td>
    </tr>
)}

{!fetchError && filteredProducts.length === 0 && (
    <tr>
        <td colSpan="7" className="no-products">
            {products.length === 0
                ? "Your inventory is empty. Add your first product to get started."
                : "No products found. Try changing your search or filters."}
        </td>
    </tr>
)}

                                </tbody>
                            </table>

                        </div>
                    )}

                    <div className="table-footer">
                        Showing {filteredProducts.length} of {totalProducts} products
                    </div>

                </section>

                {/* FOOTER */}
                <footer className="dashboard-footer">
                    StockWise Inventory Management System
                    <span>Built with MERN Stack</span>
                </footer>

            </main>
        </div>
    );
}

export default App;
