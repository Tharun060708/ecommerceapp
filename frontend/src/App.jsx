import { useEffect, useState } from "react";
import axios from "axios";
import {
  ShoppingCart,
  Search,
  Plus,
  Minus,
  Trash2,
  X,
  User,
} from "lucide-react";
import "./index.css";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showCart, setShowCart] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginMessage, setLoginMessage] = useState("");
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [showOrders, setShowOrders] = useState(false);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [newProduct, setNewProduct] = useState({
  name: "",
  category: "",
  price: "",
  description: "",
  image_url: "",
  stock: "",
});

  // Fetch products
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/products")
      .then((res) => setProducts(res.data))
      .catch((err) => console.error("Products error:", err));
  }, []);

  // Add to cart
  const addToCart = (product) => {
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    if (existing.quantity >= product.stock) {
      alert("Sorry! No more stock available.");
      return;
    }

    setCart(
      cart.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  } else {
    if (product.stock <= 0) {
      alert("This product is out of stock!");
      return;
    }

    setCart([...cart, { ...product, quantity: 1 }]);
  }
};

  // Increase quantity
  const increase = (id) => {
    setCart(
      cart.map((item) =>
        item.id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // Decrease quantity
  const decrease = (id) => {
    setCart(
      cart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove item
  const removeItem = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };
  // Checkout function
const handleCheckout = async () => {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  if (!loggedInUser) {
    alert("Please login first!");
    setShowLogin(true);
    return;
  }

  try {
    const response = await axios.post(
      "http://localhost:5000/api/orders",
      {
        user_id: loggedInUser.id,
        items: cart,
        total: total,
      }
    );

    alert(
      "Order placed successfully! Order ID: " +
      response.data.orderId
    );

    setCart([]);
    setShowCart(false);

  } catch (error) {
    console.error("Order error:", error);

    alert(
      error.response?.data?.message ||
      "Failed to place order!"
    );
  }
};
  // Login function
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginMessage("Logging in...");

    try {
      const response = await axios.post(
        "http://localhost:5000/api/login",
        {
          email,
          password,
        }
      );

      const user = response.data.user || response.data;

console.log("Logged in user:", user);

setLoggedInUser(user);
      setLoginMessage("Login successful!");

      setTimeout(() => {
        setShowLogin(false);
        setLoginMessage("");
        setEmail("");
        setPassword("");
      }, 1000);
    } catch (error) {
      setLoginMessage(
        error.response?.data?.message || "Invalid email or password"
      );
    }
  };

  // Logout
  const handleLogout = () => {
    setLoggedInUser(null);
    setLoginMessage("");
  };
  // Add Product (Admin)
const handleAddProduct = async (e) => {
  e.preventDefault();

  try {
    await axios.post("http://localhost:5000/api/products", newProduct);

    alert("Product added successfully! 🎉");

    setNewProduct({
      name: "",
      category: "",
      price: "",
      description: "",
      image_url: "",
      stock: "",
    });

    // Refresh products
    const response = await axios.get("http://localhost:5000/api/products");
    setProducts(response.data);

  } catch (error) {
    console.error("Add product error:", error);
    alert(error.response?.data?.message || "Failed to add product!");
  }
};
// Delete Product (Admin)
const handleDeleteProduct = async (id) => {
  const confirmDelete = window.confirm(
    "Are you sure you want to delete this product?"
  );

  if (!confirmDelete) return;

  try {
    await axios.delete(`http://localhost:5000/api/products/${id}`);

    alert("Product deleted successfully!");

    const response = await axios.get(
      "http://localhost:5000/api/products"
    );

    setProducts(response.data);
  } catch (error) {
    console.error("Delete product error:", error);
    alert("Failed to delete product!");
  }
};
// EDIT PRODUCT
const handleEditProduct = async (product) => {
  const updatedName = prompt("Enter product name:", product.name);
  if (updatedName === null) return;

  const updatedPrice = prompt("Enter price:", product.price);
  if (updatedPrice === null) return;

  const updatedStock = prompt("Enter stock:", product.stock);
  if (updatedStock === null) return;

  try {
    await axios.put(`http://localhost:5000/api/products/${product.id}`, {
      ...product,
      name: updatedName,
      price: updatedPrice,
      stock: updatedStock,
    });

    alert("Product updated successfully! 🎉");

    const response = await axios.get("http://localhost:5000/api/products");
    setProducts(response.data);
  } catch (error) {
    console.error(error);
    alert("Failed to update product!");
  }
};
  // Fetch My Orders
const fetchOrders = async () => {
  if (!loggedInUser) {
    alert("Please login first!");
    setShowLogin(true);
    return;
  }

  setLoadingOrders(true);
  setShowOrders(true);
  setShowCart(false);

  try {
    console.log("User ID:", loggedInUser.id);

    const response = await axios.get(
  `http://localhost:5000/api/orders/${loggedInUser.id}`
);

    console.log("Orders received:", response.data);

    setOrders(response.data);
  } catch (error) {
    console.error("Orders error:", error);
    alert("Failed to fetch orders!");
  } finally {
    setLoadingOrders(false);
  }
};

  // Cart total
  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  // Cart count
  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  // Search and category filter
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="app">

      {/* NAVBAR */}
      <nav className="navbar">
        <h1 className="logo">
          Shop<span>Zone.</span>
        </h1>

        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="nav-actions">

          {loggedInUser ? (
  <>
    {loggedInUser.role === "admin" && (
      <button
        className="login-button"
        onClick={() => setShowAdmin(true)}
      >
        Admin Dashboard
      </button>
    )}

    <button className="login-button" onClick={handleLogout}>
      <User size={18} />
      Logout
    </button>
  </>
) : (
  <button
    className="login-button"
    onClick={() => {
      setShowLogin(true);
      setLoginMessage("");
    }}
  >
    Login
  </button>
)}
          <button
  className="login-button"
  onClick={fetchOrders}
>
  My Orders
</button>

          <button
            className="cart-button"
            onClick={() => setShowCart(!showCart)}
          >
            <ShoppingCart size={20} />
            Cart
            <span className="cart-count">{cartCount}</span>
          </button>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <p className="hero-label">NEW COLLECTION 2026</p>

          <h1>
            Discover Products
            <br />
            You'll Love.
          </h1>

          <p>
            Explore amazing products at incredible prices.
            Your shopping journey starts here.
          </p>

          <button
            className="hero-button"
            onClick={() =>
              document.getElementById("products").scrollIntoView({
                behavior: "smooth",
              })
            }
          >
            Shop Now →
          </button>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="categories">
        <h2>Categories</h2>

        <div className="category-buttons">
          {["All", "Electronics", "Fashion", "Accessories"].map((cat) => (
            <button
              key={cat}
              className={category === cat ? "active" : ""}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="products-section" id="products">
        <div className="section-heading">
          <div>
            <p>OUR COLLECTION</p>
            <h2>Featured Products</h2>
          </div>

          <span>{filteredProducts.length} products</span>
        </div>

        <div className="product-grid">
          {filteredProducts.map((product) => (
            <div className="product-card" key={product.id}>
              <div className="product-image">
                <img src={product.image_url} alt={product.name} />
              </div>

              <div className="product-info">
                <span className="product-category">
                  {product.category}
                </span>

                <h3>{product.name}</h3>

                <p className="description">
                  {product.description}
                </p>

                <div className="product-bottom">
                  <h2>
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </h2>

                  <button onClick={() => addToCart(product)}>
                    <Plus size={18} />
                    Add
                  </button>
                </div>

                <p className="stock">
                  {product.stock} items available
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
      {/* ADMIN DASHBOARD */}
{showAdmin && loggedInUser?.role === "admin" && (
  <div className="admin-panel">
    <div className="admin-header">
      <h2>⚙️ Admin Dashboard</h2>
      <button onClick={() => setShowAdmin(false)}>
        <X size={20} />
      </button>
    </div>

    <h3>Add New Product</h3>

    <form onSubmit={handleAddProduct} className="admin-form">

      <input
        type="text"
        placeholder="Product Name"
        value={newProduct.name}
        onChange={(e) =>
          setNewProduct({ ...newProduct, name: e.target.value })
        }
        required
      />

      <select
        value={newProduct.category}
        onChange={(e) =>
          setNewProduct({ ...newProduct, category: e.target.value })
        }
        required
      >
        <option value="">Select Category</option>
        <option value="Electronics">Electronics</option>
        <option value="Fashion">Fashion</option>
        <option value="Accessories">Accessories</option>
      </select>

      <input
        type="number"
        placeholder="Price"
        value={newProduct.price}
        onChange={(e) =>
          setNewProduct({ ...newProduct, price: e.target.value })
        }
        required
      />

      <input
        type="number"
        placeholder="Stock"
        value={newProduct.stock}
        onChange={(e) =>
          setNewProduct({ ...newProduct, stock: e.target.value })
        }
        required
      />

      <input
        type="text"
        placeholder="Image URL"
        value={newProduct.image_url}
        onChange={(e) =>
          setNewProduct({ ...newProduct, image_url: e.target.value })
        }
        required
      />

      <textarea
        placeholder="Product Description"
        value={newProduct.description}
        onChange={(e) =>
          setNewProduct({ ...newProduct, description: e.target.value })
        }
        required
      />

      <button type="submit" className="add-product-button">
        <Plus size={18} />
        Add Product
      </button>

    </form>
    {/* MANAGE PRODUCTS */}
<h3 style={{ marginTop: "30px" }}>Manage Products</h3>

<div className="admin-products-list">
  {products.map((product) => (
    <div className="admin-product-item" key={product.id}>
      <div className="admin-product-details">
        <img
          src={product.image_url}
          alt={product.name}
        />

        <div>
          <h4>{product.name}</h4>
          <p>₹{Number(product.price).toLocaleString("en-IN")}</p>
          <p>Stock: {product.stock}</p>
        </div>
      </div>

      <div className="admin-actions">
  <button
    className="edit-product-button"
    onClick={() => handleEditProduct(product)}
  >
    ✏️
  </button>

  <button
    className="delete-product-button"
    onClick={() => handleDeleteProduct(product.id)}
  >
    <Trash2 size={18} />
  </button>
</div>
    </div>
  ))}
</div>
  </div>
)}
      {/* MY ORDERS */}
{showOrders && (
  <div className="orders-panel">
    <div className="orders-header">
      <h2>📦 My Orders</h2>

      <button onClick={() => setShowOrders(false)}>
        <X size={20} />
      </button>
    </div>

    {loadingOrders ? (
      <p>Loading orders...</p>
    ) : orders.length === 0 ? (
      <p>You haven't placed any orders yet.</p>
    ) : (
      orders.map((order) => (
        <div className="order-card" key={`${order.order_id}-${order.product_id}`}>
          <div className="order-info">
            <h3>Order #{order.order_id}</h3>

            <p>Product: {order.product_name}</p>

            <p>Quantity: {order.quantity}</p>

            <p>Price: ₹{Number(order.price).toLocaleString("en-IN")}</p>

            <p>
              Order Total: ₹{Number(order.total).toLocaleString("en-IN")}
            </p>

            <p>Status: {order.status || "Processing"}</p>

            <p>
              Date:{" "}
              {order.order_date
                ? new Date(order.order_date).toLocaleDateString("en-IN")
                : "N/A"}
            </p>
          </div>

          {order.image_url && (
            <img
              src={order.image_url}
              alt={order.product_name}
              className="order-image"
            />
          )}
        </div>
      ))
    )}
  </div>
)}

      {/* CART */}
      {showCart && (
        <div className="cart-panel">
          <div className="cart-header">
            <h2>Your Cart 🛒</h2>

            <button onClick={() => setShowCart(false)}>
              <X size={20} />
            </button>
          </div>

          {cart.length === 0 ? (
            <p className="empty-cart">Your cart is empty!</p>
          ) : (
            <>
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <img src={item.image_url} alt={item.name} />

                  <div className="cart-details">
                    <h4>{item.name}</h4>

                    <p>
                      ₹{Number(item.price).toLocaleString("en-IN")}
                    </p>

                    <div className="quantity">
                      <button onClick={() => decrease(item.id)}>
                        <Minus size={14} />
                      </button>

                      <span>{item.quantity}</span>

                      <button onClick={() => increase(item.id)}>
                        <Plus size={14} />
                      </button>

                      <button onClick={() => removeItem(item.id)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <div className="cart-total">
                <h3>Total</h3>
                <h3>₹{total.toLocaleString("en-IN")}</h3>
              </div>

              <button
  className="checkout-button"
  onClick={handleCheckout}
>
  Proceed to Checkout
</button>
            </>
          )}
        </div>
      )}

      {/* LOGIN POPUP */}
      {showLogin && (
        <div className="login-overlay">
          <div className="login-modal">

            <button
              className="close-login"
              onClick={() => setShowLogin(false)}
            >
              <X size={20} />
            </button>

            <h2>Welcome Back 👋</h2>
            <p>Login to your ShopZone account</p>

            <form onSubmit={handleLogin}>
              <label>Email</label>

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Password</label>

              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button type="submit" className="submit-login">
                Login
              </button>
            </form>

            {loginMessage && (
              <p className="login-message">{loginMessage}</p>
            )}
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer>
        <h2>ShopZone.</h2>
        <p>© 2026 ShopZone. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;