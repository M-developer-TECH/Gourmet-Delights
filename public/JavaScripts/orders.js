document.addEventListener("DOMContentLoaded", () => {
  const ordersContainer = document.getElementById("ordersContainer");

  const userId = localStorage.getItem("userId");
  if (!userId) {
    alert("Please login first!");
    window.location.href = "/login";
    return;
  }

  fetch(`/api/user/orders/${userId}`)
    .then(res => res.json())
    .then(data => {
      if (!Array.isArray(data) || data.length === 0) {
        ordersContainer.innerHTML = `
          <p style="text-align:center; color:#666; font-size:1.1rem; margin-top:40px;">
            No orders found.
          </p>`;
        return;
      }

      ordersContainer.innerHTML = data.map(order => {
        const items = Array.isArray(order.items) ? order.items : [];
        const itemsHtml = items.map(i => `
          <li style="
            margin: 5px 0;
            font-size: 0.95rem;
            display: flex;
            justify-content: space-between;
            border-bottom: 1px dashed #eee;
            padding-bottom: 4px;
          ">
            <span>${i.name} <small style="color:#888;">(x${i.quantity})</small></span> 
            <span style="color:#ff7f50; font-weight:600;">$${parseFloat(i.price).toFixed(2)}</span>
          </li>
        `).join("");

        const orderUUID = order.orderUuid || order.uuid || 'N/A';

        const getStatusStyle = (status) => {
          switch (status?.toLowerCase()) {
            case 'pending':
              return { bg: '#fff8e1', border: '#ffca28', text: '#a67c00', icon: '⏳' };
            case 'accepted':
              return { bg: '#e8f5e9', border: '#43a047', text: '#1b5e20', icon: '✅' };
            case 'rejected':
              return { bg: '#ffebee', border: '#e53935', text: '#b71c1c', icon: '❌' };
            case 'completed':
              return { bg: '#e3f2fd', border: '#1e88e5', text: '#0d47a1', icon: '🏁' };
            default:
              return { bg: '#f5f5f5', border: '#9e9e9e', text: '#424242', icon: '📦' };
          }
        };

        const { bg, border, text, icon } = getStatusStyle(order.status);

        return `
          <div class="order-card" style="
            background:#fff;
            border-left: 6px solid ${border};
            border-radius: 12px;
            padding: 22px;
            margin-bottom: 20px;
            box-shadow: 0 4px 10px rgba(0,0,0,0.06);
            transition: all 0.3s ease;
          ">
            <h3 style="
              color:#2b2d42;
              font-size:1.3rem;
              margin-bottom:10px;
              font-weight:600;
            ">Order #${orderUUID}</h3>

            <div style="line-height:1.6; color:#444;">
              <p><strong>Name:</strong> ${order.fullName || "N/A"}</p>
              <p><strong>Email:</strong> ${order.email || "N/A"}</p>
              <p><strong>Phone:</strong> ${order.phone || "N/A"}</p>
              <p><strong>Address:</strong> ${order.address || "N/A"}, ${order.city || "N/A"}</p>
              <p><strong>Instructions:</strong> ${order.instructions || "None"}</p>
              <p><strong>Subtotal:</strong> $${parseFloat(order.subtotal || 0).toFixed(2)}</p>
              <p><strong>Tax:</strong> $${parseFloat(order.tax || 0).toFixed(2)}</p>
              <p style="
                color:#ff7f50;
                font-weight:700;
                font-size:1.05rem;
                margin-top:6px;
              "><strong>Total:</strong> $${parseFloat(order.total || 0).toFixed(2)}</p>
              <p><strong>Date:</strong> ${order.date ? new Date(order.date).toLocaleString() : "N/A"}</p>
            </div>

            <div style="
              margin:14px 0;
              display:inline-block;
              background:${bg};
              color:${text};
              border:1px solid ${border};
              border-radius:20px;
              padding:6px 14px;
              font-weight:600;
            ">${icon} ${order.status}</div>
            <div>
              <strong>Items:</strong>
              <ul style="list-style:none; padding:0; margin-top:8px;">
                ${itemsHtml}
              </ul>
            </div>
          </div>
        `;
      }).join("");
    })
    .catch(err => {
      console.error("Error fetching orders:", err);
      ordersContainer.innerHTML = `
        <p style="text-align:center; color:#e53935; font-size:1.1rem; margin-top:40px;">
          Failed to load orders. Please try again later.
        </p>`;
    });
});