const express = require("express");
const cors = require("cors");
const db = require("./database");

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.send("E-Commerce Backend Running!");
});

// Test database
app.get("/test-db", (req, res) => {
    db.query("SHOW TABLES", (err, result) => {
        if (err) {
            return res.status(500).send(err.message);
        }

        res.json(result);
    });
});

// GET all products
app.get("/api/products", (req, res) => {
    const sql = "SELECT * FROM products";

    db.query(sql, (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        res.json(result);
    });
});
// UPDATE PRODUCT
app.put("/api/products/:id", (req, res) => {
  const { name, category, price, description, image_url, stock } = req.body;
  const id = req.params.id;

  const sql = `UPDATE products SET name=?, category=?, price=?, description=?, image_url=?, stock=? WHERE id=?`;

  db.query(sql, [name, category, price, description, image_url, stock, id], (err, result) => {
    if (err) return res.status(500).json({ message: err.message });
    if (result.affectedRows === 0)
      return res.status(404).json({ message: "Product not found" });

    res.json({ message: "Product updated successfully!" });
  });
});
// DELETE PRODUCT
app.delete("/api/products/:id", (req, res) => {
  const productId = req.params.id;

  db.query(
    "DELETE FROM products WHERE id = ?",
    [productId],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Product not found" });
      }

      res.json({ message: "Product deleted successfully!" });
    }
  );
});

// GET product by ID
app.get("/api/products/:id", (req, res) => {
    const id = req.params.id;

    const sql = "SELECT * FROM products WHERE id = ?";

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (result.length === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json(result[0]);
    });
});

// ADD product
app.post("/api/products", (req, res) => {
    const { name, description, price, category, stock, image_url } = req.body;

    const sql = `
        INSERT INTO products 
        (name, description, price, category, stock, image_url)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [name, description, price, category, stock, image_url],
        (err, result) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                message: "Product added successfully!",
                productId: result.insertId
            });
        }
    );
});
// LOGIN API
app.post("/api/login", (req, res) => {
    const { email, password } = req.body;

    const sql = "SELECT * FROM users WHERE email = ? AND password = ?";

    db.query(sql, [email, password], (err, result) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (result.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        res.json({
            message: "Login successful!",
            user: result[0]
        });
    });
});
// PLACE ORDER API
app.post("/api/orders", (req, res) => {
    const { user_id, items, total } = req.body;

    if (!items || items.length === 0) {
        return res.status(400).json({
            message: "Cart is empty"
        });
    }

    const orderSql = "INSERT INTO orders (user_id, total) VALUES (?, ?)";

    db.query(orderSql, [user_id, total], (err, orderResult) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        const orderId = orderResult.insertId;

        const itemSql = `
            INSERT INTO order_items
            (order_id, product_id, quantity, price)
            VALUES ?
        `;

        const itemValues = items.map(item => [
            orderId,
            item.id,
            item.quantity,
            item.price
        ]);

        db.query(itemSql, [itemValues], (err) => {
            if (err) {
                return res.status(500).json({ error: err.message });
            }

            res.status(201).json({
                message: "Order placed successfully!",
                orderId: orderId
            });
        });
    });
});

// Start server
app.listen(5000, () => {
    console.log("Server running on http://localhost:5000");
});
// GET USER ORDERS
app.get("/api/orders/:userId", (req, res) => {
  const userId = req.params.userId;

  const sql = `
    SELECT 
      o.id AS order_id,
      o.total,
      o.status,
      o.order_date,
      oi.product_id,
      oi.quantity,
      oi.price,
      p.name AS product_name,
      p.image_url
    FROM orders o
    JOIN order_items oi ON o.id = oi.order_id
    JOIN products p ON oi.product_id = p.id
    WHERE o.user_id = ?
    ORDER BY o.order_date DESC
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json(result);
  });
});