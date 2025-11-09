// ===========================
// DOM Elements
// ===========================
const menuItems = document.querySelectorAll(".menu-item");
const pageSections = document.querySelectorAll(".page-section");
const pageTitle = document.getElementById("page-title");
const productModal = document.getElementById("product-modal");
const productForm = document.getElementById("product-form");
const addProductBtn = document.getElementById("add-product-btn");
const closeModalBtns = document.querySelectorAll(".close-modal");

// Order Modal Elements
const orderModal = document.getElementById("order-modal");
const modalOrderId = document.getElementById("modal-order-id");
const modalCustomer = document.getElementById("modal-customer");
const modalEmail = document.getElementById("modal-email");
const modalPhone = document.getElementById("modal-phone");
const modalAddress = document.getElementById("modal-address");
const modalCity = document.getElementById("modal-city");
const modalInstructions = document.getElementById("modal-instructions");
const modalItemsTable = document
  .getElementById("modal-items-table")
  ?.querySelector("tbody");
const modalSubtotal = document.getElementById("modal-subtotal");
const modalTax = document.getElementById("modal-tax");
const modalTotal = document.getElementById("modal-total");
const modalAcceptBtn = document.getElementById("modal-accept-btn");
const modalRejectBtn = document.getElementById("modal-reject-btn");
const messagesTableBody = document.querySelector("#messages-table tbody");
const messageModal = document.getElementById("messageModal");
const closeMessageModal = document.getElementById("closeMessageModal");
const modalName = document.getElementById("modalName");
const modalMessage = document.getElementById("modalMessage");
const subscribersTableBody = document.querySelector("#subscribed-table tbody");
const ordersTableBody = document.querySelector("#ordersTable tbody");
const historyTableBody = document.querySelector("#orderHistoryTable tbody");

let currentOrderId = null;

// ===========================
// Initialize Dashboard
// ===========================
document.addEventListener("DOMContentLoaded", function () {
  console.log("🔄 Admin dashboard initializing...");

  // Show dashboard directly without authentication
  document.getElementById("admin-dashboard").style.display = "block";

  // Initialize dashboard functions
  fetchOrders();
  loadMessages();
  loadSubscribers();
  loadActiveOrders();
  loadOrderHistory();
  loadUsers();
  loadProductsTable();
});

// ===========================
// Navigation
// ===========================
menuItems.forEach((item) => {
  item.addEventListener("click", () => {
    const page = item.getAttribute("data-page");

    menuItems.forEach((i) => i.classList.remove("active"));
    item.classList.add("active");

    pageSections.forEach((section) => section.classList.remove("active"));
    document.getElementById(page).classList.add("active");

    pageTitle.textContent = item.querySelector("span").textContent;

    // Load content only for the active page
    if (page === "dashboard" || page === "orders") {
      fetchOrders();
    } else if (page === "products") {
      loadProductsTable();
    } else if (page === "customers") {
      loadCustomersTable();
    } else if (page === "messages") {
      loadMessages();
    } else if (page === "subscribers") {
      loadSubscribers();
    } else if (page === "order-history") {
      loadOrderHistory();
    }
  });
});

// ===========================
// Modal Controls
// ===========================
if (addProductBtn) {
  addProductBtn.addEventListener("click", () => {
    console.log("➕ Add product button clicked");
    document.getElementById("product-modal-title").textContent = "Add Product";
    productForm.reset();
    document.getElementById("product-id").value = "";
    productModal.style.display = "flex";
    document.body.style.overflow = "hidden";
  });
}

if (closeModalBtns) {
  closeModalBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (productModal) productModal.style.display = "none";
      if (orderModal) orderModal.style.display = "none";
      if (messageModal) messageModal.classList.remove("active");
      document.body.style.overflow = "auto";
    });
  });
}

// Update modal button event listeners for Move to Delivery and Reject
if (modalAcceptBtn) {
  modalAcceptBtn.addEventListener("click", () =>
    moveToDelivery(currentOrderId)
  );
}

if (modalRejectBtn) {
  modalRejectBtn.addEventListener("click", () =>
    handleOrderReject(currentOrderId)
  );
}

window.addEventListener("click", (e) => {
  if (productModal && e.target === productModal) {
    productModal.style.display = "none";
  }
  if (orderModal && e.target === orderModal) {
    orderModal.style.display = "none";
  }
});

// ===========================
// Product Form Submission (CREATE & UPDATE)
// ===========================
if (productForm) {
  productForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    console.log("📝 Product form submitted");

    const productId = document.getElementById("product-id").value;
    const productData = {
      name: document.getElementById("product-name").value.trim(),
      price: parseFloat(document.getElementById("product-price").value),
      category: document.getElementById("product-category").value.trim(),
      description: document.getElementById("product-description").value.trim(),
      image: document.getElementById("product-image").value.trim(),
      availability:
        document.getElementById("product-available").value === "true"
          ? "available"
          : "unavailable",
    };

    // Validation
    if (!productData.name) {
      alert("Product name is required");
      return;
    }
    if (!productData.price || productData.price <= 0) {
      alert("Valid price is required");
      return;
    }

    try {
      let url, method;

      if (productId) {
        // UPDATE existing product
        url = `/api/products/${productId}`;
        method = "PUT";
      } else {
        // CREATE new product
        url = "/api/products";
        method = "POST";
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(productData),
      });

      const result = await response.json();

      if (!response.ok) {
        alert(`❌ Error: ${result.message || "Failed to save product"}`);
        return;
      }

      // Success
      alert(
        productId
          ? "✅ Product updated successfully!"
          : "✅ Product added successfully!"
      );
      productModal.style.display = "none";
      document.body.style.overflow = "auto";
      loadProductsTable(); // Reload the table
    } catch (err) {
      console.error("❌ Error saving product:", err);
      alert("❌ Server error while saving product.");
    }
  });
}

// ===========================
// Load Products Table (READ)
// ===========================
// ===========================
// Button Styles Injection
// ===========================
const style = document.createElement("style");
style.textContent = `
  /* ✏️ Edit Button */
  .edit-btn {
    background-color: #f8c828 !important;
    color: white !important;
    border: none;
    padding: 8px 16px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.25s ease;
    margin-right: 8px;
  }
  .edit-btn:hover {
    background-color: #e6b400 !important;
    transform: translateY(-2px);
    box-shadow: 0 2px 6px rgba(248, 200, 40, 0.4);
  }

  /* 🗑️ Delete Button */
  .delete-btn {
    background-color: #e74c3c !important;
    color: white !important;
    border: none;
    padding: 8px 16px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.25s ease;
  }
  .delete-btn:hover {
    background-color: #ff1900 !important;
    transform: translateY(-2px);
    box-shadow: 0 2px 6px rgba(231, 76, 60, 0.5);
    }
    .read-btn{
    background-color: #f8c828 !important;
     color: white !important;
    border: none;
    padding: 8px 16px;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 500;
    transition: all 0.25s ease;  
    }
    .read-btn:hover { 
background-color: #c99a12; /* hover color */
  transform: translateY(-2px);
}
  .delete-sub {
  background: #e74c3c !important;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.delete-sub:hover {
  background: #ff1900 !important;
  transform: translateY(-2px);
}


`;
document.head.appendChild(style);

async function loadProductsTable() {
  try {
    console.log("🔄 Loading products table...");

    const response = await fetch("/api/products");

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("📦 Products data:", data);

    const tbody = document.querySelector("#products-table tbody");
    if (!tbody) {
      console.error("❌ Products table tbody not found");
      return;
    }

    tbody.innerHTML = "";

    if (!data.products || data.products.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; padding: 20px;">
            No products found. Add your first product!
          </td>
        </tr>
      `;
      return;
    }

    data.products.forEach((product) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${product.name}</td>
        <td>$${product.price}</td>
        <td>${product.category || "-"}</td>
        <td>
          <span class="status-badge status-${product.availability === "available" ? "available" : "unavailable"}">
            ${product.availability}
          </span>
        </td>
        <td>
          <button class="edit-btn" data-id="${product.id}">Edit</button>
          <button class="delete-btn" data-id="${product.id}" style="background:red;color:white;">Delete</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    // Add Edit/Delete functionality
    document.querySelectorAll(".edit-btn").forEach((btn) => {
      btn.addEventListener("click", () => openEditModal(btn.dataset.id));
    });

    document.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => deleteProduct(btn.dataset.id));
    });
  } catch (err) {
    console.error("❌ Error loading products:", err);
    const tbody = document.querySelector("#products-table tbody");
    if (tbody) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; padding: 20px; color: red;">
            Error loading products: ${err.message}
          </td>
        </tr>
      `;
    }
  }
}

// ===========================
// Edit Product Modal (READ single product)
// ===========================
async function openEditModal(id) {
  try {
    console.log("✏️ Opening edit modal for product ID:", id);

    const response = await fetch(`/api/products/${id}`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Fill form with product data
    document.getElementById("product-id").value = id;
    document.getElementById("product-modal-title").textContent = "Edit Product";
    document.getElementById("product-name").value = data.product.name;
    document.getElementById("product-price").value = data.product.price;
    document.getElementById("product-category").value =
      data.product.category || "";
    document.getElementById("product-description").value =
      data.product.description || "";
    document.getElementById("product-image").value = data.product.image || "";
    document.getElementById("product-available").value =
      data.product.availability === "available" ? "true" : "false";

    productModal.style.display = "flex";
    document.body.style.overflow = "hidden";
  } catch (err) {
    console.error("❌ Error fetching product for edit:", err);
    alert("❌ Product not found or server error.");
  }
}

// ===========================
// Delete Product (DELETE)
// ===========================
async function deleteProduct(id) {
  console.log("🗑️ Delete product called with ID:", id);

  if (
    !confirm(
      "Are you sure you want to delete this product? This action cannot be undone."
    )
  ) {
    console.log("❌ User cancelled deletion");
    return;
  }

  try {
    const response = await fetch(`/api/products/${id}`, {
      method: "DELETE",
    });

    const result = await response.json();
    console.log("📨 Delete response:", result);

    if (!response.ok) {
      alert(`❌ Error: ${result.message || "Failed to delete product"}`);
      return;
    }

    alert(result.message || "✅ Product deleted successfully");
    loadProductsTable(); // Refresh the table
  } catch (err) {
    console.error("❌ Error deleting product:", err);
    alert("❌ Server error while deleting product.");
  }
}

// ===========================
// Fetch & Display Orders
// ===========================
window.ordersData = [];

async function fetchOrders() {
  try {
    const res = await fetch("/api/admin/orders");
    if (!res.ok) throw new Error("Failed to fetch orders");

    const orders = await res.json();
    window.ordersData = orders;

    const ordersTable = document.querySelector("#orders-table tbody");
    const recentOrdersTable = document.querySelector(
      "#recent-orders-table tbody"
    );

    if (ordersTable) ordersTable.innerHTML = "";
    if (recentOrdersTable) recentOrdersTable.innerHTML = "";

    let totalRevenue = 0;

    orders.forEach((order, index) => {
      totalRevenue += parseFloat(order.total || 0);

      const customerCell = `${order.fullName || "—"}<br><small>${order.phone || "No Number"}</small>`;
      const itemsHtml = (order.items || [])
        .map((i) => `${i.name} (x${i.quantity})`)
        .join("<br>");

      const rowHtml = `
        <tr>
          <td>#${order.id}</td>
          <td>${customerCell}</td>
          <td>${itemsHtml}</td>
          <td>$${Number(order.total || 0).toFixed(2)}</td>
          <td>${new Date(order.date).toLocaleString()}</td>
          <td class="action-buttons">
            <button class="btn btn-view" onclick="viewOrder(${order.id})">View</button>
          </td>
        </tr>
      `;

      if (ordersTable) ordersTable.insertAdjacentHTML("beforeend", rowHtml);
      if (recentOrdersTable && index < 5)
        recentOrdersTable.insertAdjacentHTML("beforeend", rowHtml);
    });

    // Dashboard Stats
    const totalOrdersEl = document.getElementById("total-orders");
    const totalRevenueEl = document.getElementById("total-revenue");
    const pendingOrdersEl = document.getElementById("pending-orders");
    const totalCustomersEl = document.getElementById("total-customers");

    if (totalOrdersEl) totalOrdersEl.textContent = orders.length;
    if (totalRevenueEl)
      totalRevenueEl.textContent = `$${totalRevenue.toFixed(2)}`;
    if (pendingOrdersEl)
      pendingOrdersEl.textContent = orders.filter(
        (o) => (o.status || "Pending") === "Pending"
      ).length;
    if (totalCustomersEl)
      totalCustomersEl.textContent = new Set(orders.map((o) => o.phone)).size;
  } catch (err) {
    console.error("❌ Failed to load orders:", err);
  }
}

// =======================================================
// PERMANENT FIX: Remove order from frontend after accept/reject
// =======================================================

// Method 1: Smart removal by finding the exact row
function removeOrderRowPermanently(orderId) {
  console.log("🔍 Removing order ID:", orderId);

  // Method 1: Remove by data attribute (fastest and most reliable)
  const row = document.querySelector(`tr[data-order-id="${orderId}"]`);
  if (row) {
    console.log("✅ Found order row by data attribute, removing...");
    row.style.opacity = "0.5";
    setTimeout(() => row.remove(), 300);
    return true;
  }

  // Method 2: Fallback - check button onclick
  const rows = document.querySelectorAll("#orders-table tbody tr");
  let found = false;

  rows.forEach((row) => {
    const buttons = row.querySelectorAll("button");
    buttons.forEach((button) => {
      const onclick = button.getAttribute("onclick");
      if (onclick && onclick.includes(`viewOrder(${orderId})`)) {
        console.log("✅ Found order by button onclick, removing...");
        row.style.opacity = "0.5";
        setTimeout(() => row.remove(), 300);
        found = true;
      }
    });
  });

  // Show empty message if no orders left
  setTimeout(() => {
    const tbody = document.querySelector("#orders-table tbody");
    const remainingRows = tbody.querySelectorAll("tr").length;

    // Check if the only row left is the "no orders" message
    const hasNoOrdersMessage = tbody.innerHTML.includes("No Pending Orders");

    if (remainingRows === 0 || (remainingRows === 1 && hasNoOrdersMessage)) {
      tbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 40px; color: #666;">
                        <div style="font-size: 48px; margin-bottom: 10px;">📭</div>
                        <h3>No Pending Orders</h3>
                        <p>All orders have been processed</p>
                    </td>
                </tr>
            `;
    }
  }, 350);

  return found;
}

// ✅ 100% Fixed Version: Refresh Orders Table from Server (No Cache Issue)
async function refreshOrdersTable() {
  try {
    console.log("🔄 Refreshing orders table from server...");

    // ✅ Force fresh fetch every time (disable cache completely)
    const response = await fetch(`/api/admin/orders?_=${Date.now()}`, {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" },
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const orders = await response.json();

    // ✅ Get table body safely
    const tbody = document.querySelector("#orders-table tbody");
    if (!tbody) {
      console.error("❌ Orders table body not found");
      return;
    }

    // ✅ Clear existing data
    tbody.innerHTML = "";

    // ✅ Show message if no pending orders
    if (!orders || orders.length === 0) {
      tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; padding: 40px; color: #666;">
                        <div style="font-size: 48px; margin-bottom: 10px;">📭</div>
                        <h3>No Pending Orders</h3>
                        <p>All orders have been processed</p>
                    </td>
                </tr>
            `;
      console.log("✅ No pending orders — table cleared");
      return;
    }

    // ✅ Rebuild the table with updated fresh data
    orders.forEach((order) => {
      const customerCell = `
                ${order.fullName || "—"}<br>
                <small>${order.phone || "No Number"}</small>
            `;

      const itemsHtml = (order.items || [])
        .map((i) => `${i.name} (x${i.quantity})`)
        .join("<br>");

      const row = document.createElement("tr");
      row.setAttribute("data-id", order.id); // ✅ for removing rows dynamically
      row.innerHTML = `
                <td>#${order.id}</td>
                <td>${customerCell}</td>
                <td>${itemsHtml}</td>
                <td>$${Number(order.total || 0).toFixed(2)}</td>
                <td>${new Date(order.date).toLocaleString()}</td>
                <td class="action-buttons">
                    <button class="btn btn-view" onclick="viewOrder(${order.id})">View</button>
                </td>
            `;
      tbody.appendChild(row);
    });

    console.log(`✅ Table refreshed with ${orders.length} orders`);
  } catch (error) {
    console.error("❌ Error refreshing table:", error);
    // ✅ Fallback — full reload if something breaks
    location.reload();
  }
}

// ===========================
// SIMPLE FIX: Move to Delivery
// ===========================
async function moveToDelivery(orderId) {
  if (!confirm(`Move order #${orderId} to delivery?`)) return;

  try {
    const response = await fetch(`/api/admin/orders/${orderId}/move`, {
      method: "POST",
    });

    const result = await response.json();

    if (result.success) {
      alert(`✅ Order moved to delivery!`);
      orderModal.style.display = "none";

      // ADD THIS ONE LINE:
      location.reload(); // ← THIS WILL AUTO-REMOVE IT
    } else {
      alert(`❌ Error: ${result.message}`);
    }
  } catch (err) {
    console.error("Error:", err);
    alert("❌ Server error");
  }
}

// ===========================
// SIMPLE FIX: Handle Order Reject
// ===========================
async function handleOrderReject(orderId) {
  if (!confirm(`Reject order #${orderId}?`)) return;

  try {
    const response = await fetch(`/api/admin/orders/${orderId}/action`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ action: "reject", newStatus: "Cancelled" }),
    });

    const result = await response.json();

    if (result.success) {
      alert(`❌ Order rejected!`);
      orderModal.style.display = "none";

      // ADD THIS ONE LINE:
      location.reload(); // ← THIS WILL AUTO-REMOVE IT
    } else {
      alert(`❌ Error: ${result.message}`);
    }
  } catch (err) {
    console.error("Error:", err);
    alert("❌ Server error");
  }
}

// ===========================
// Handle Order Reject (FAST & RELIABLE FIX)
// ===========================
async function handleOrderReject(orderId) {
  if (!confirm(`Reject order #${orderId}?`)) return;

  try {
    // Use the existing endpoint that already works
    const response = await fetch(`/api/admin/orders/${orderId}/action`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ action: "reject", newStatus: "Cancelled" }),
    });

    const result = await response.json();

    if (result.success) {
      alert(`❌ Order #${orderId} rejected!`);
      orderModal.style.display = "none";

      // SIMPLE FIX: Just refresh the orders table
      await refreshOrdersTable();
    } else {
      alert(`❌ Error: ${result.message}`);
    }
  } catch (err) {
    console.error("Error:", err);
    alert("❌ Server error - refreshing page");
    location.reload(); // Final fallback
  }
}

// ===========================
// View Order Modal
// ===========================
window.viewOrder = function (orderId) {
  const order = window.ordersData.find((o) => o.id === orderId);
  if (!order || !orderModal) return;

  currentOrderId = order.id;

  modalOrderId.textContent = order.id;
  modalCustomer.textContent = order.fullName + " (" + order.phone + ")";
  modalEmail.textContent = order.email || "—";
  modalPhone.textContent = order.phone || "—";
  modalAddress.textContent = order.address || "—";
  modalCity.textContent = order.city || "—";
  modalInstructions.textContent = order.instructions || "";

  if (modalItemsTable) {
    modalItemsTable.innerHTML = "";
    (order.items || []).forEach((i) => {
      const row = `<tr>
        <td>${i.name}</td>
        <td>${i.quantity}</td>
        <td>$${i.price}</td>
        <td>${i.image ? `<img src="${i.image}" width="50">` : "-"}</td>
      </tr>`;
      modalItemsTable.insertAdjacentHTML("beforeend", row);
    });
  }

  modalSubtotal.textContent = (order.subtotal || 0).toFixed(2);
  modalTax.textContent = (order.tax || 0).toFixed(2);
  modalTotal.textContent = (order.total || 0).toFixed(2);

  // Update modal buttons to show Move to Delivery and Reject
  if (modalAcceptBtn) {
    modalAcceptBtn.textContent = "Move to Delivery";
    modalAcceptBtn.style.display = "block";
  }

  if (modalRejectBtn) {
    modalRejectBtn.textContent = "Reject Order";
    modalRejectBtn.style.display = "block";
  }

  orderModal.style.display = "flex";
};

// ===========================
// Customers Table
// ===========================
function loadCustomersTable() {
  const table = document.querySelector("#customers-table tbody");
  if (!table) return;

  table.innerHTML = "<tr><td colspan='5'></td></tr>";
}

// ===========================
// Messages Management
// ===========================
function loadMessages() {
  if (!messagesTableBody) return;

  fetch("/api/messages")
    .then((res) => res.json())
    .then((data) => {
      messagesTableBody.innerHTML = "";
      if (data.success) {
        data.messages.forEach((msg) => {
          const row = document.createElement("tr");
          row.innerHTML = `
            <td>${msg.id}</td>
            <td>${msg.name}</td>
            <td>${msg.email}</td>
            <td>${new Date(msg.date).toLocaleString()}</td>
            <td>
              <button class="read-btn" data-id="${msg.id}">Read</button>
              <button class="delete-btn" data-id="${msg.id}" style="background:red; color:white;">Delete</button>
            </td>
          `;
          messagesTableBody.appendChild(row);
        });

        // Read button event listeners
        document.querySelectorAll(".read-btn").forEach((btn) => {
          btn.addEventListener("click", function () {
            const id = parseInt(this.getAttribute("data-id"));
            const message = data.messages.find((m) => m.id === id);
            if (
              message &&
              modalName &&
              modalEmail &&
              modalMessage &&
              messageModal
            ) {
              modalName.textContent = message.name;
              modalEmail.textContent = message.email;
              modalMessage.textContent = message.message;
              messageModal.classList.add("active");
              document.body.style.overflow = "hidden";

              // Mark as read
              fetch(`/api/messages/read/${id}`, {
                method: "POST",
              });
            }
          });
        });

        // Delete button event listeners
        document.querySelectorAll(".delete-btn").forEach((btn) => {
          btn.addEventListener("click", function () {
            const id = this.getAttribute("data-id");
            if (confirm("Are you sure you want to delete this message?")) {
              fetch(`/api/messages/${id}`, {
                method: "DELETE",
              })
                .then((res) => {
                  if (!res.ok)
                    throw new Error(`HTTP error! status: ${res.status}`);
                  return res.json();
                })
                .then((resp) => {
                  if (resp.success) {
                    alert("Message deleted successfully.");
                    loadMessages();
                  } else {
                    alert("Failed to delete message.");
                  }
                })
                .catch((err) => {
                  console.error("Delete error:", err);
                  alert("Error deleting message. Check server logs.");
                });
            }
          });
        });
      }
    })
    .catch((err) => {
      console.error(err);
      alert("Server error while fetching messages.");
    });
}

// ===========================
// Subscribers Management
// ===========================
function loadSubscribers() {
  if (!subscribersTableBody) return;

  fetch("/api/subscribers")
    .then((res) => res.json())
    .then((data) => {
      subscribersTableBody.innerHTML = "";
      if (data.success) {
        data.subscribers.forEach((sub) => {
          const row = document.createElement("tr");
          row.innerHTML = `
            <td>${sub.id}</td>
            <td>${sub.email}</td>
            <td>${new Date(sub.date).toLocaleString()}</td>
            <td>
              <button class="delete-sub" data-id="${sub.id}" style="background:red; color:white;">Delete</button>
            </td>
          `;
          subscribersTableBody.appendChild(row);
        });

        // Delete subscriber event listeners
        document.querySelectorAll(".delete-sub").forEach((btn) => {
          btn.addEventListener("click", function () {
            const id = this.getAttribute("data-id");
            if (confirm("Delete this subscriber?")) {
              fetch(`/api/subscribers/${id}`, {
                method: "DELETE",
              })
                .then((res) => res.json())
                .then((resp) => {
                  if (resp.success) {
                    alert("Subscriber deleted successfully.");
                    loadSubscribers();
                  } else {
                    alert("Failed to delete subscriber.");
                  }
                })
                .catch((err) => {
                  console.error(err);
                  alert("Server error while deleting subscriber.");
                });
            }
          });
        });
      }
    })
    .catch((err) => {
      console.error(err);
      alert("Server error while fetching subscribers.");
    });
}

// ===========================
// Users Management
// ===========================
const usersTableBody = document.querySelector("#usersTable tbody");

function loadUsers() {
  fetch("/api/users")
    .then((res) => res.json())
    .then((data) => {
      usersTableBody.innerHTML = "";
      if (data.success) {
        data.users.forEach((user) => {
          const row = document.createElement("tr");
          row.innerHTML = `
            <td>${user.id}</td>
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td>${new Date(user.created_at).toLocaleString()}</td>
            <td>
              <button class="delete-btn" data-id="${user.id}" style="background:red;color:white;">Delete</button>
            </td>
          `;
          usersTableBody.appendChild(row);
        });

        // Delete button handler
        document.querySelectorAll(".delete-btn").forEach((btn) => {
          btn.addEventListener("click", function () {
            const id = this.getAttribute("data-id");
            if (confirm("Are you sure you want to delete this user?")) {
              fetch(`/api/users/${id}`, { method: "DELETE" })
                .then((res) => res.json())
                .then((resp) => {
                  if (resp.success) {
                    alert("User deleted successfully");
                    loadUsers();
                  } else {
                    alert("Failed to delete user.");
                  }
                })
                .catch((err) => {
                  console.error(err);
                  alert("Server error while deleting user.");
                });
            }
          });
        });
      }
    })
    .catch((err) => {
      console.error(err);
      alert("Server error while loading users.");
    });
}

// ===========================
// Active Orders Management
// ===========================
function loadActiveOrders() {
  if (!ordersTableBody) return;

  fetch("/api/admin/orders")
    .then((res) => res.json())
    .then((orders) => {
      ordersTableBody.innerHTML = "";

      if (orders.length === 0) {
        ordersTableBody.innerHTML = `
          <tr>
            <td colspan="8" style="text-align: center; padding: 20px;">
              No active orders
            </td>
          </tr>
        `;
        return;
      }

      orders.forEach((order) => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>#${order.id}</td>
          <td>${order.fullName}</td>
          <td>${order.email}</td>
          <td>${order.phone}</td>
          <td>${order.city}</td>
          <td>$${order.total}</td>
          <td>${new Date(order.date).toLocaleString()}</td>
          <td>
            <button class="btn-view" data-id="${order.id}">View</button>
          </td>
        `;
        ordersTableBody.appendChild(row);
      });

      // Attach button actions
      document.querySelectorAll(".btn-view").forEach((btn) => {
        btn.addEventListener("click", function () {
          const orderId = this.getAttribute("data-id");
          viewOrder(orderId);
        });
      });
    })
    .catch((err) => {
      console.error("Error loading orders:", err);
      ordersTableBody.innerHTML = `
        <tr>
          <td colspan="8" style="text-align: center; padding: 20px; color: red;">
            Error loading orders
          </td>
        </tr>
      `;
    });
}

// =========================
// Order History Management
// =========================
async function loadOrderHistory() {
  console.log("🔄 loadOrderHistory() called");

  const historyTableBody = document.querySelector("#order-history-table tbody");

  if (!historyTableBody) {
    console.error(
      "❌ historyTableBody not found - looking for #order-history-table tbody"
    );
    return;
  }

  console.log("✅ historyTableBody found, loading order history...");

  try {
    const response = await fetch("/api/admin/order-history", {
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("📨 Response status:", response.status);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("📦 Full API response:", data);

    historyTableBody.innerHTML = "";

    if (!data.history || data.history.length === 0) {
      console.log("ℹ️ No orders in history");
      historyTableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 20px;">
            No orders in history yet
          </td>
        </tr>
      `;
      return;
    }

    console.log(`📊 Found ${data.history.length} orders in history`);

    // Display all orders in the table
    data.history.forEach((order, index) => {
      console.log(`📦 Order ${index + 1}:`, order);

      const itemsCount = order.items ? order.items.length : 0;
      const itemsText = itemsCount === 1 ? "1 item" : `${itemsCount} items`;

      // Use order_uuid instead of order_id
      const orderId = order.order_uuid
        ? order.order_uuid.substring(0, 8).toUpperCase()
        : `#${order.id}`;

      const row = document.createElement("tr");

      row.innerHTML = `
        
        <td>
          <div class="customer-info">
            <strong>${order.fullName || "—"}</strong>
            <small>${order.email || "No email"}</small>
            <small>${order.phone || "No phone"}</small>
          </div>
        </td>
        <td>${order.address || "—"}</td>
        <td>${itemsText}</td>
        <td>$${Number(order.total || 0).toFixed(2)}</td>
        <td>
          <span class="status-badge status-${order.status ? order.status.toLowerCase().replace(" ", "-") : "pending"}">
            ${order.status || "Pending"}
          </span>
        </td>
        <td>${new Date(order.created_at).toLocaleString()}</td>
      `;

      historyTableBody.appendChild(row);
    });

    console.log("✅ Order history table populated successfully");
  } catch (err) {
    console.error("❌ Error loading order history:", err);
    historyTableBody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 20px; color: red;">
          Error loading order history: ${err.message}
        </td>
      </tr>
    `;
  }
}

async function rejectOrder(orderId) {
  if (!confirm(`Are you sure you want to reject order #${orderId}?`)) return;

  try {
    console.log(`❌ Rejecting order #${orderId}...`);

    const response = await fetch(`/api/admin/orders/${orderId}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    const result = await response.json();

    if (!response.ok)
      throw new Error(result.message || "Failed to reject order");

    if (result.success) {
      alert(`🚫 Order #${orderId} rejected successfully`);
      orderModal.style.display = "none";

      // 🔥 Remove from frontend instantly
      removeOrderRowPermanently(orderId);

      // ✅ Refresh updated data from DB
      await refreshOrdersTable();

      // Reload other views if available
      if (typeof loadOrderHistory === "function") loadOrderHistory();
    } else {
      alert(`❌ ${result.message}`);
    }
  } catch (err) {
    console.error("❌ Error rejecting order:", err);
    alert(`❌ Failed to reject order: ${err.message}`);
    setTimeout(() => location.reload(), 1000);
  }
}
