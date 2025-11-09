// ====== IMPORTS ======
const express = require("express");
const app = express();
const bodyParser = require("body-parser");
const cors = require("cors");
const db = require("./db");
const bcrypt = require("bcrypt");
const path = require("path");
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

// ====== MIDDLEWARE ======
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// =======================================================
// 🟢 BASIC ROUTES
// =======================================================
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.get("/delivery", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "delivery.html"));
});

app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "register.html"));
});

app.get("/user/orders", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "orders.html"));
});

// =======================================================
// 🟢 SAVE ORDER (with user_id) - UUID-safe
// =======================================================
app.post("/api/orders", (req, res) => {
  const { customer, items, subtotal, tax, total, userId } = req.body;

  if (!customer || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).send("Invalid order data");
  }

  const orderUuid = uuidv4();

  const orderSql = `
    INSERT INTO orders (uuid, user_id, fullName, email, phone, address, city, instructions, subtotal, tax, total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(orderSql, [
    orderUuid,
    userId || null,
    customer.fullName,
    customer.email,
    customer.phone,
    customer.address,
    customer.city,
    customer.instructions || "",
    subtotal,
    tax,
    total,
  ], (err, result) => {
    if (err) {
      console.error("❌ Error inserting order:", err);
      return res.status(500).send("Failed to save order");
    }

    const itemSql = `
      INSERT INTO order_items (order_uuid, name, price, quantity, image)
      VALUES ?
    `;
    const values = items.map(i => [orderUuid, i.name, i.price, i.quantity || 1, i.image || ""]);

    db.query(itemSql, [values], (err2) => {
      if (err2) {
        console.error("❌ Error inserting items:", err2);
        return res.status(500).send("Failed to save order items");
      }

      res.json({ message: "Order placed successfully!", orderUuid });
    });
  });
});

// =======================================================
// 🔵 USER: GET USER ORDERS (FIXED - INCLUDES HISTORY)
// =======================================================
app.get("/api/user/orders/:userId", (req, res) => {
  const userId = req.params.userId;

  const userSql = "SELECT email FROM users WHERE id = ?";

  db.query(userSql, [userId], (userErr, userResults) => {
    if (userErr || userResults.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const userEmail = userResults[0].email;

    const sql = `
      SELECT 
        o.id,
        o.uuid AS orderUuid,
        o.fullName,
        o.email,
        o.phone,
        o.address,
        o.city,
        o.instructions,
        o.subtotal,
        o.tax,
        o.total,
        o.date,
        'Pending' as status,
        'active' as order_type
      FROM orders o
      WHERE o.user_id = ?
      
      UNION ALL
      
      SELECT 
        oh.id,
        oh.order_uuid AS orderUuid,
        oh.fullName,
        oh.email,
        oh.phone,
        oh.address,
        oh.city,
        oh.instructions,
        oh.subtotal,
        oh.tax,
        oh.total,
        oh.created_at as date,
        COALESCE(oh.status, 'Completed') as status,
        'history' as order_type
      FROM order_history oh
      WHERE oh.user_id = ? OR oh.email = ?
      
      ORDER BY date DESC
    `;

    db.query(sql, [userId, userId, userEmail], async (err, orders) => {
      if (err) {
        console.error("❌ Error fetching user orders:", err);
        return res.status(500).json({ error: "Failed to fetch orders" });
      }

      // Fetch items for each order
      const ordersWithItems = await Promise.all(orders.map(async (order) => {
        let items = [];
        
        if (order.order_type === 'active') {
          try {
            const [itemResults] = await db.promise().query(
              "SELECT name, price, quantity, image FROM order_items WHERE order_uuid = ?",
              [order.orderUuid]
            );
            items = itemResults || [];
          } catch (itemErr) {
            console.error("❌ Error fetching order items:", itemErr);
          }
        } else if (order.order_type === 'history') {
          try {
            const [historyResults] = await db.promise().query(
              "SELECT items FROM order_history WHERE id = ?",
              [order.id]
            );
            
            if (historyResults.length > 0 && historyResults[0].items) {
              items = JSON.parse(historyResults[0].items);
            }
          } catch (parseErr) {
            console.error("❌ Error parsing history items:", parseErr);
          }
        }

        return {
          ...order,
          items: items
        };
      }));

      res.json(ordersWithItems);
    });
  });
});

// =======================================================
// 🟣 REGISTER
// =======================================================
app.post("/api/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10;
    const hashed = await bcrypt.hash(password, saltRounds);

    const sql = `INSERT INTO users (username, email, password) VALUES (?, ?, ?)`;
    db.query(sql, [username, email, hashed], (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).json({ error: "Username or email already exists" });
        }
        return res.status(500).json({ error: "Registration failed" });
      }
      res.json({ message: "User registered successfully", userId: result.insertId });
    });
  } catch (e) {
    res.status(500).json({ error: "Server error" });
  }
});

// =======================================================
// 🟠 LOGIN
// =======================================================
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).send("Please fill all fields");
  }

  const sql = "SELECT * FROM users WHERE email = ?";
  db.query(sql, [email], async (err, results) => {
    if (err) {
      return res.status(500).send("Database error");
    }

    if (results.length === 0) {
      return res.status(401).send("Invalid email or password");
    }

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).send("Invalid email or password");
    }

    res.json({
      message: "Login successful",
      username: user.username,
      userId: user.id,
    });
  });
});

// =======================================================
// SUBSCRIBE
// =======================================================
app.post("/api/subscribe", (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  const sql = "INSERT INTO subscribers (email) VALUES (?)";
  db.query(sql, [email], (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.json({ success: false, message: "This email is already subscribed!" });
      }
      return res.status(500).json({ message: "Server error" });
    }

    res.json({ success: true, message: "Subscribed successfully!" });
  });
});

// =======================================================
// MESSAGE
// =======================================================
app.post("/api/message", (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }

  const sql = "INSERT INTO messages (name, email, message) VALUES (?, ?, ?)";
  db.query(sql, [name, email, message], (err, result) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Database error" });
    }

    res.json({ success: true, message: "Message sent successfully!" });
  });
});

// =======================================================
// 🟡 ADMIN: GET ALL ORDERS
// =======================================================
app.get("/api/admin/orders", (req, res) => {
  const ordersSql = `
    SELECT 
      o.id,
      o.uuid,
      o.fullName,
      o.email,
      o.phone,
      o.address,
      o.city,
      o.instructions,
      o.subtotal,
      o.tax,
      o.total,
      o.date,
      o.status,
      'new' as order_type
    FROM orders o
    WHERE o.status = 'Pending'
    
    UNION ALL
    
    SELECT 
      do.id,
      do.order_uuid as uuid,
      do.fullName,
      do.email,
      do.phone,
      do.address,
      do.city,
      do.instructions,
      do.subtotal,
      do.tax,
      do.total,
      do.created_at as date,
      do.status,
      'delivery' as order_type
    FROM delivery_orders do
    WHERE do.status IN ('Pending', 'Cooking', 'Picked Up', 'Out for Delivery')
    
    UNION ALL
    
    SELECT 
      oh.id,
      oh.order_uuid as uuid,
      oh.fullName,
      oh.email,
      oh.phone,
      oh.address,
      oh.city,
      oh.instructions,
      oh.subtotal,
      oh.tax,
      oh.total,
      oh.created_at as date,
      oh.status,
      'history' as order_type
    FROM order_history oh
    WHERE oh.status IN ('Accepted', 'Rejected', 'Delivered', 'Cancelled')
    
    ORDER BY date DESC
  `;

  db.query(ordersSql, (err, orders) => {
    if (err) {
      console.error("❌ Error fetching admin orders:", err);
      return res.status(500).json({ error: "Failed to fetch orders" });
    }

    if (orders.length === 0) {
      return res.json([]);
    }

    const orderUuids = orders.map(order => order.uuid);

    const itemsSql = `
      SELECT order_uuid, name, price, quantity, image 
      FROM order_items 
      WHERE order_uuid IN (?)
    `;

    db.query(itemsSql, [orderUuids], (err2, items) => {
      if (err2) {
        return res.status(500).json({ error: "Failed to fetch order items" });
      }

      const formattedResults = orders.map(order => {
        const orderItems = items.filter(item => item.order_uuid === order.uuid);
        return {
          id: order.id,
          uuid: order.uuid,
          fullName: order.fullName,
          email: order.email,
          phone: order.phone,
          address: order.address,
          city: order.city,
          instructions: order.instructions,
          subtotal: Number(order.subtotal || 0),
          tax: Number(order.tax || 0),
          total: Number(order.total || 0),
          date: order.date,
          status: order.status,
          order_type: order.order_type,
          items: orderItems
        };
      });

      res.json(formattedResults);
    });
  });
});

// =======================================================
// 🟡 ADMIN: UPDATE ORDER STATUS
// =======================================================
app.put("/api/admin/orders/:id/status", (req, res) => {
  const orderId = req.params.id;
  const { status } = req.body;

  const sql = "UPDATE orders SET status = ? WHERE id = ?";
  db.query(sql, [status, orderId], (err, result) => {
    if (err) {
      return res.status(500).json({ error: "Failed to update order status" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({ message: "Order status updated" });
  });
});

// =======================================================
// 🟡 ADMIN: ACCEPT/REJECT ORDER
// =======================================================
app.post("/api/admin/orders/:id/action", (req, res) => {
  const orderId = req.params.id;
  const { action } = req.body;

  if (!["accept", "reject"].includes(action)) {
    return res.status(400).json({ success: false, message: "Invalid action" });
  }

  const status = action === "accept" ? "Accepted" : "Rejected";

  const selectOrderSQL = "SELECT * FROM orders WHERE id = ?";

  db.query(selectOrderSQL, [orderId], (err, orderResults) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Database error" });
    }

    if (orderResults.length === 0) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const order = orderResults[0];

    const selectItemsSQL = "SELECT * FROM order_items WHERE order_uuid = ?";
    db.query(selectItemsSQL, [order.uuid], (itemsErr, items) => {
      if (itemsErr) {
        return res.status(500).json({ success: false, message: "Database error" });
      }

      const insertHistorySQL = `
        INSERT INTO order_history 
        (order_uuid, user_id, fullName, email, phone, address, city, instructions, 
         subtotal, tax, total, status, items)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      const historyValues = [
        order.uuid,
        order.user_id || null,
        order.fullName,
        order.email,
        order.phone,
        order.address,
        order.city,
        order.instructions,
        order.subtotal,
        order.tax,
        order.total,
        status,
        JSON.stringify(items || [])
      ];

      db.query(insertHistorySQL, historyValues, (historyErr, historyResult) => {
        if (historyErr) {
          return res.status(500).json({ success: false, message: "Failed to save to history: " + historyErr.message });
        }

        if (action === "accept") {
          const insertDeliverySQL = `
            INSERT INTO delivery_orders 
            (order_uuid, fullName, email, phone, address, city, instructions, 
             subtotal, tax, total, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `;
          
          const deliveryValues = [
            order.uuid,
            order.fullName,
            order.email,
            order.phone,
            order.address,
            order.city,
            order.instructions || '',
            order.subtotal,
            order.tax,
            order.total,
            "Pending"
          ];

          db.query(insertDeliverySQL, deliveryValues, (deliveryErr) => {
            if (deliveryErr) {
              console.error("❌ Error inserting into delivery_orders:", deliveryErr);
            }
            
            completeOrderDeletion(orderId, res, historyResult, status);
          });
        } else {
          completeOrderDeletion(orderId, res, historyResult, status);
        }
      });
    });
  });
});

// Helper function to delete order and send response
function completeOrderDeletion(orderId, res, historyResult, status) {
  const deleteOrderSQL = "DELETE FROM orders WHERE id = ?";
  db.query(deleteOrderSQL, [orderId], (deleteErr, deleteResult) => {
    if (deleteErr) {
      return res.status(500).json({ success: false, message: "Failed to delete order" });
    }

    res.json({
      success: true,
      message: `Order ${status.toLowerCase()} and moved to ${status === 'Accepted' ? 'delivery' : 'history'}`,
      historyId: historyResult.insertId
    });
  });
}

// =======================================================
// 🟡 ADMIN: MESSAGES MANAGEMENT
// =======================================================
app.get("/api/messages", (req, res) => {
  const sql = "SELECT * FROM messages ORDER BY date DESC";
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
    res.json({ success: true, messages: results });
  });
});

app.post("/api/messages/read/:id", (req, res) => {
  const messageId = req.params.id;
  const sql = "UPDATE messages SET read_status = 1 WHERE id = ?";
  db.query(sql, [messageId], (err, result) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
    res.json({ success: true, message: "Message marked as read" });
  });
});

app.delete("/api/messages/:id", (req, res) => {
  const id = req.params.id;
  const sql = "DELETE FROM messages WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Database error" });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "Message not found" });
    }
    res.json({ success: true, message: "Message deleted successfully" });
  });
});

// =======================================================
// 🟡 ADMIN: SUBSCRIBERS MANAGEMENT
// =======================================================
app.get("/api/subscribers", (req, res) => {
  const sql = "SELECT * FROM subscribers ORDER BY date DESC";
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
    res.json({ success: true, subscribers: results });
  });
});

app.delete("/api/subscribers/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM subscribers WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Server error" });
    }
    res.json({ success: true, message: "Subscriber deleted successfully" });
  });
});

// =======================================================
// 🟡 ADMIN: USERS MANAGEMENT
// =======================================================
app.get("/api/users", (req, res) => {
  const sql = "SELECT id, username, email, created_at FROM users ORDER BY created_at DESC";
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Database error" });
    }
    res.json({ success: true, users: results });
  });
});

app.delete("/api/users/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM users WHERE id = ?";
  db.query(sql, [id], (err) => {
    if (err) {
      return res.status(500).json({ success: false, message: "Database error" });
    }
    res.json({ success: true, message: "User deleted successfully" });
  });
});

// =======================================================
// 🟡 PRODUCTS CRUD
// =======================================================
app.get("/api/products", (req, res) => {
  const sql = "SELECT * FROM products ORDER BY id DESC";
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }
    res.json({ success: true, products: results });
  });
});

app.get("/api/products/:id", (req, res) => {
  const { id } = req.params;
  const sql = "SELECT * FROM products WHERE id = ?";
  db.query(sql, [id], (err, results) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ success: true, product: results[0] });
  });
});

app.post("/api/products", (req, res) => {
  const { name, price, category, description, image, availability } = req.body;

  if (!name || !price) return res.status(400).json({ message: "Name and Price are required" });

  const sql = `
    INSERT INTO products (name, price, category, description, image, availability)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [name, price, category || null, description || null, image || null, availability || 'available'],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Database error" });
      }
      res.json({ message: "Product added successfully", productId: result.insertId });
    }
  );
});

app.put("/api/products/:id", (req, res) => {
  const { id } = req.params;
  const { name, price, category, description, image, availability } = req.body;

  if (!name || !price) return res.status(400).json({ message: "Name and Price are required" });

  const sql = `
    UPDATE products 
    SET name = ?, price = ?, category = ?, description = ?, image = ?, availability = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [name, price, category || null, description || null, image || null, availability || 'available', id],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: "Database error" });
      }
      if (result.affectedRows === 0) return res.status(404).json({ message: "Product not found" });
      res.json({ message: "Product updated successfully" });
    }
  );
});

app.delete("/api/products/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM products WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: "Database error" });
    }
    if (result.affectedRows === 0) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted successfully" });
  });
});

// =======================================================
// 🚚 DELIVERY PANEL ROUTES
// =======================================================
app.get("/api/admin/delivery-orders", async (req, res) => {
  try {
    const sql = `
      SELECT 
        order_uuid,
        fullName,
        email,
        phone,
        address,
        city,
        instructions,
        order_items,
        subtotal,
        tax,
        total,
        status,
        created_at
      FROM delivery_orders 
      WHERE status IN ('Pending', 'Cooking', 'Picked Up', 'Out for Delivery')
      ORDER BY 
        CASE 
          WHEN status = 'Pending' THEN 1
          WHEN status = 'Cooking' THEN 2
          WHEN status = 'Picked Up' THEN 3
          WHEN status = 'Out for Delivery' THEN 4
          ELSE 5
        END,
        created_at DESC
    `;

    const [results] = await db.promise().query(sql);

    const ordersWithItems = await Promise.all(results.map(async (order) => {
      try {
        let items = [];

        if (order.order_items) {
          try {
            items = JSON.parse(order.order_items);
          } catch (parseError) {
            console.log("Could not parse order_items JSON, fetching from order_items table");
          }
        }

        if (items.length === 0) {
          const [dbItems] = await db.promise().query(
            "SELECT name, price, quantity, image FROM order_items WHERE order_uuid = ?",
            [order.order_uuid]
          );
          items = dbItems || [];
        }

        return {
          order_uuid: order.order_uuid,
          fullName: order.fullName,
          email: order.email,
          phone: order.phone,
          address: order.address,
          city: order.city,
          instructions: order.instructions,
          subtotal: order.subtotal,
          tax: order.tax,
          total: order.total,
          status: order.status,
          items: items,
          created_at: order.created_at
        };
      } catch (error) {
        console.error("❌ Error fetching items for order:", order.order_uuid, error);
        return {
          ...order,
          items: []
        };
      }
    }));

    res.json({
      success: true,
      orders: ordersWithItems
    });

  } catch (err) {
    console.error("❌ Database error:", err);
    res.status(500).json({ success: false, message: "Database error" });
  }
});

app.put("/api/admin/delivery-orders/:uuid/status", async (req, res) => {
  const orderUuid = req.params.uuid;
  const { status } = req.body;

  console.log(`🔄 Updating status for order ${orderUuid} to: ${status}`);

  try {
    await db.promise().query(
      "UPDATE delivery_orders SET status = ? WHERE order_uuid = ?",
      [status, orderUuid]
    );

    await db.promise().query(
      "UPDATE orders SET status = ? WHERE uuid = ?",
      [status, orderUuid]
    );

    const updateHistorySQL = "UPDATE order_history SET status = ? WHERE order_uuid = ?";
    
    db.query(updateHistorySQL, [status, orderUuid], (historyErr, historyResult) => {
      if (historyErr) {
        console.error("❌ Error updating order_history:", historyErr);
      }
      
      if (historyResult.affectedRows === 0) {
        console.log(`⚠️ No order found in order_history with UUID: ${orderUuid}, creating new entry...`);
        createOrderHistoryEntry(orderUuid, status, res);
      } else {
        console.log(`✅ Updated order_history for ${orderUuid} to status: ${status}`);
        completeStatusUpdate(orderUuid, status, res);
      }
    });

  } catch (err) {
    console.error("❌ Database error:", err);
    res.status(500).json({ success: false, message: "Database error" });
  }
});

// Helper function to create order history entry
async function createOrderHistoryEntry(orderUuid, status, res) {
  try {
    const [deliveryOrders] = await db.promise().query(
      "SELECT * FROM delivery_orders WHERE order_uuid = ?",
      [orderUuid]
    );

    if (deliveryOrders.length === 0) {
      console.error("❌ Order not found in delivery_orders:", orderUuid);
      return completeStatusUpdate(orderUuid, status, res);
    }

    const order = deliveryOrders[0];
    
    const [items] = await db.promise().query(
      "SELECT * FROM order_items WHERE order_uuid = ?",
      [orderUuid]
    );

    const insertSQL = `
      INSERT INTO order_history 
      (order_uuid, user_id, fullName, email, phone, address, city, instructions, 
       subtotal, tax, total, status, items)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const [userOrders] = await db.promise().query(
      "SELECT user_id FROM orders WHERE uuid = ?",
      [orderUuid]
    );
    
    const userId = userOrders.length > 0 ? userOrders[0].user_id : null;

    await db.promise().query(insertSQL, [
      orderUuid,
      userId,
      order.fullName,
      order.email,
      order.phone,
      order.address,
      order.city,
      order.instructions || '',
      order.subtotal,
      order.tax,
      order.total,
      status,
      JSON.stringify(items || [])
    ]);

    console.log(`✅ Created new order_history entry for ${orderUuid}`);
    completeStatusUpdate(orderUuid, status, res);
    
  } catch (createErr) {
    console.error("❌ Error creating order_history entry:", createErr);
    completeStatusUpdate(orderUuid, status, res);
  }
}

// Helper function to complete the status update
function completeStatusUpdate(orderUuid, status, res) {
  db.query(
    "INSERT INTO order_timeline (order_uuid, status, timestamp) VALUES (?, ?, NOW())",
    [orderUuid, status],
    (timelineErr) => {
      if (timelineErr) {
        console.error("❌ Error adding to timeline:", timelineErr);
      }

      if (status === 'Delivered' || status === 'Cancelled') {
        moveToDeliveryHistory(orderUuid, status);
      }

      res.json({
        success: true,
        message: `Order status updated to ${status} successfully`
      });
    }
  );
}

async function moveToDeliveryHistory(orderUuid, finalStatus) {
  try {
    const [orders] = await db.promise().query(
      'SELECT * FROM delivery_orders WHERE order_uuid = ?',
      [orderUuid]
    );

    if (orders.length > 0) {
      const order = orders[0];

      const [timeline] = await db.promise().query(
        'SELECT * FROM order_timeline WHERE order_uuid = ? ORDER BY timestamp',
        [orderUuid]
      );

      await db.promise().query(`
        INSERT INTO delivery_orders_history 
        (order_uuid, fullName, email, phone, address, city, instructions, 
         order_items, subtotal, tax, total, status, delivery_boy_id, timeline)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        order.order_uuid,
        order.fullName,
        order.email,
        order.phone,
        order.address,
        order.city,
        order.instructions,
        order.order_items,
        order.subtotal,
        order.tax,
        order.total,
        finalStatus,
        order.delivery_boy_id,
        JSON.stringify(timeline)
      ]);

      await db.promise().query(
        'DELETE FROM order_timeline WHERE order_uuid = ?',
        [orderUuid]
      );

      await db.promise().query(
        'DELETE FROM delivery_orders WHERE order_uuid = ?',
        [orderUuid]
      );

      console.log(`✅ Order ${orderUuid} moved to delivery history with status: ${finalStatus}`);
    }
  } catch (error) {
    console.error('❌ Error moving order to delivery history:', error);
    throw error;
  }
}

app.post("/api/admin/orders/:id/move", async (req, res) => {
  const orderId = req.params.id;

  try {
    const [rows] = await db.promise().query(
      "SELECT * FROM orders WHERE id = ?",
      [orderId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const order = rows[0];

    const [existingDelivery] = await db.promise().query(
      "SELECT * FROM delivery_orders WHERE order_uuid = ?",
      [order.uuid]
    );

    if (existingDelivery.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Order is already in delivery panel"
      });
    }

    const [items] = await db.promise().query(
      "SELECT name, price, quantity, image FROM order_items WHERE order_uuid = ?",
      [order.uuid]
    );

    await db.promise().query(
      `INSERT INTO delivery_orders 
        (order_uuid, fullName, email, phone, address, city, instructions, 
         order_items, subtotal, tax, total, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        order.uuid,
        order.fullName,
        order.email,
        order.phone,
        order.address,
        order.city,
        order.instructions || '',
        JSON.stringify(items || []),
        order.subtotal,
        order.tax,
        order.total,
        "Pending"
      ]
    );

    await db.promise().query(
      "INSERT INTO order_timeline (order_uuid, status, timestamp) VALUES (?, 'Pending', NOW())",
      [order.uuid]
    );

    await db.promise().query(
      "UPDATE orders SET status = 'In Delivery' WHERE id = ?",
      [orderId]
    );

    res.json({
      success: true,
      message: "Order moved to delivery successfully"
    });

  } catch (err) {
    console.error("❌ Error moving order to delivery:", err);

    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        success: false,
        message: "Order is already in delivery panel"
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error: " + err.message
    });
  }
});

app.get("/api/admin/delivery-history", async (req, res) => {
  try {
    const [results] = await db.promise().query(`
      SELECT 
        order_uuid,
        fullName,
        email,
        phone,
        address,
        city,
        instructions,
        items as order_items,
        subtotal,
        tax,
        total,
        status,
        created_at
      FROM order_history 
      WHERE status IN ('Delivered', 'Cancelled', 'Accepted')
      ORDER BY created_at DESC
    `);

    const formattedHistory = results.map(order => {
      let items = [];
      try {
        items = order.order_items ? JSON.parse(order.order_items) : [];
      } catch (parseError) {
        items = [];
      }

      return {
        order_uuid: order.order_uuid,
        fullName: order.fullName,
        email: order.email,
        phone: order.phone,
        address: order.address,
        city: order.city,
        instructions: order.instructions,
        subtotal: order.subtotal,
        tax: order.tax,
        total: order.total,
        status: order.status,
        items: items,
        created_at: order.created_at
      };
    });

    res.json({
      success: true,
      history: formattedHistory
    });

  } catch (err) {
    console.error("❌ Database error:", err);
    res.status(500).json({
      success: false,
      message: "Database error"
    });
  }
});

app.get("/api/delivery/orders/:uuid/timeline", async (req, res) => {
  try {
    const orderUuid = req.params.uuid;

    const [timeline] = await db.promise().query(`
      SELECT status, timestamp, notes 
      FROM order_timeline 
      WHERE order_uuid = ? 
      ORDER BY timestamp ASC
    `, [orderUuid]);

    res.json({
      success: true,
      timeline: timeline
    });

  } catch (err) {
    console.error("❌ Database error:", err);
    res.status(500).json({
      success: false,
      message: "Database error"
    });
  }
});

app.get("/api/admin/order-history", (req, res) => {
  console.log("✅ /api/admin/order-history route called");
  
  const sql = `
    SELECT 
      id,
      order_uuid,
      fullName,
      email,
      phone,
      address,
      city,
      instructions,
      subtotal,
      tax,
      total,
      status,
      items,
      created_at
    FROM order_history 
    ORDER BY created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("❌ Database error fetching order history:", err);
      return res.status(500).json({
        success: false,
        message: "Database error fetching order history"
      });
    }

    console.log(`✅ Found ${results.length} orders in history`);

    const formattedHistory = results.map(order => {
      let itemsArray = [];
      try {
        itemsArray = order.items ? JSON.parse(order.items) : [];
      } catch (parseErr) {
        itemsArray = [];
      }

      return {
        id: order.id,
        order_uuid: order.order_uuid,
        fullName: order.fullName,
        email: order.email,
        phone: order.phone,
        address: order.address,
        city: order.city,
        instructions: order.instructions,
        subtotal: Number(order.subtotal || 0),
        tax: Number(order.tax || 0),
        total: Number(order.total || 0),
        status: order.status || 'Pending',
        items: itemsArray,
        created_at: order.created_at
      };
    });

    res.json({
      success: true,
      history: formattedHistory
    });
  });
});

app.delete('/api/admin/orders/clear-all', async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    console.log('🗑️ Clearing ALL orders from database...');
    
    await connection.execute('SET FOREIGN_KEY_CHECKS = 0');
    
    await connection.execute('DELETE FROM order_items');
    await connection.execute('DELETE FROM orders');
    
    await connection.execute('ALTER TABLE orders AUTO_INCREMENT = 1');
    await connection.execute('ALTER TABLE order_items AUTO_INCREMENT = 1');
    
    await connection.execute('SET FOREIGN_KEY_CHECKS = 1');
    
    await connection.release();
    
    console.log('✅ ALL orders cleared successfully');
    res.json({ 
      success: true, 
      message: 'All orders cleared successfully' 
    });
    
  } catch (error) {
    if (connection) {
      await connection.execute('SET FOREIGN_KEY_CHECKS = 1');
      await connection.release();
    }
    console.error('❌ Error clearing orders:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error clearing orders' 
    });
  }
});

app.delete('/api/admin/orders/:id', async (req, res) => {
  const connection = await db.getConnection();
  
  try {
    const orderId = req.params.id;
    console.log(`🗑️ Deleting order: ${orderId}`);
    
    await connection.execute(
      'DELETE FROM order_items WHERE order_uuid = ?', 
      [orderId]
    );
    
    const [result] = await connection.execute(
      'DELETE FROM orders WHERE uuid = ?', 
      [orderId]
    );
    
    await connection.release();
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false, 
        message: 'Order not found' 
      });
    }
    
    console.log(`✅ Order #${orderId} deleted successfully`);
    res.json({ 
      success: true, 
      message: 'Order deleted successfully' 
    });
    
  } catch (error) {
    if (connection) await connection.release();
    console.error('❌ Error deleting order:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error deleting order' 
    });
  }
});

// =======================================================
// 🚀 START SERVER
// =======================================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});