let currentSelectedOrder = null;
let allOrders = [];
let deliveryHistory = [];

// Load orders when page loads
document.addEventListener('DOMContentLoaded', function() {
    loadDeliveryOrders();
    loadDeliveryHistory();
    
    // Search functionality for delivery history
    const historySearch = document.getElementById('history-search');
    if (historySearch) {
        historySearch.addEventListener('input', function(e) {
            filterDeliveryHistory(e.target.value);
        });
    }
});

function switchTab(tab) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Show selected tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Show/hide search based on tab
    const historySearchContainer = document.getElementById('history-search-container');
    if (historySearchContainer) {
        if (tab === 'history') {
            historySearchContainer.style.display = 'flex';
        } else {
            historySearchContainer.style.display = 'none';
        }
    }
    
    // Show appropriate tab content
    if (tab === 'active') {
        document.getElementById('active-orders').classList.add('active');
    } else if (tab === 'history') {
        document.getElementById('order-history').classList.add('active');
    }
}

// ===========================
// Load Delivery Orders from API
// ===========================
async function loadDeliveryOrders() {
    try {
        console.log("🔄 Loading delivery orders...");
        
        const response = await fetch("/api/admin/delivery-orders");
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        
        if (result.success) {
            allOrders = result.orders || [];
            console.log(`✅ Loaded ${allOrders.length} delivery orders`);
        } else {
            allOrders = [];
            console.error("❌ API returned error:", result.message);
        }
        
        updateStats(allOrders);
        displayOrdersTable(allOrders);
        
    } catch (error) {
        console.error('❌ Error loading delivery orders:', error);
        const tbody = document.getElementById('ordersTableBody');
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 20px; color: red;">
                        Error loading delivery orders: ${error.message}
                    </td>
                </tr>
            `;
        }
    }
}

// ===========================
// Load Delivery History from API
// ===========================
async function loadDeliveryHistory() {
    try {
        console.log("🔄 Loading delivery history...");
        
        const response = await fetch("/api/admin/delivery-history");
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        
        if (result.success) {
            deliveryHistory = result.history || [];
            console.log(`✅ Loaded ${deliveryHistory.length} delivery history orders`);
        } else {
            deliveryHistory = [];
            console.error("❌ API returned error:", result.message);
        }
        
        displayDeliveryHistoryTable(deliveryHistory);
        
    } catch (error) {
        console.error('❌ Error loading delivery history:', error);
        const tbody = document.getElementById('historyTableBody');
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; padding: 20px; color: red;">
                        Error loading delivery history: ${error.message}
                    </td>
                </tr>
            `;
        }
    }
}

function filterDeliveryHistory(searchTerm) {
    const filteredHistory = deliveryHistory.filter(order => 
        (order.order_uuid && order.order_uuid.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (order.fullName && order.fullName.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (order.address && order.address.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    displayDeliveryHistoryTable(filteredHistory);
}

function updateStats(orders) {
    const totalOrders = orders.length;
    const pendingDispatch = orders.filter(order => 
        order.status === 'Pending' || order.status === 'Cooking' || order.status === 'Picked Up'
    ).length;
    const outForDelivery = orders.filter(order => order.status === 'Out for Delivery').length;
    
    // Calculate delivered today from delivery history
    const today = new Date().toDateString();
    const deliveredToday = deliveryHistory.filter(order => 
        order.status === 'Delivered' && 
        new Date(order.created_at).toDateString() === today
    ).length;

    // Update stats elements if they exist
    const totalOrdersEl = document.getElementById('total-orders');
    const pendingDispatchEl = document.getElementById('pending-dispatch');
    const outForDeliveryEl = document.getElementById('out-for-delivery');
    const deliveredTodayEl = document.getElementById('delivered-today');

    if (totalOrdersEl) totalOrdersEl.textContent = totalOrders;
    if (pendingDispatchEl) pendingDispatchEl.textContent = pendingDispatch;
    if (outForDeliveryEl) outForDeliveryEl.textContent = outForDelivery;
    if (deliveredTodayEl) deliveredTodayEl.textContent = deliveredToday;
}

function displayOrdersTable(orders) {
    const tbody = document.getElementById('ordersTableBody');
    if (!tbody) {
        console.error("❌ ordersTableBody not found");
        return;
    }
    
    if (orders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px;">
                    <div style="font-size: 48px; margin-bottom: 16px;">📦</div>
                    <h3>No Orders in Delivery</h3>
                    <p style="color: #666; margin-top: 8px;">
                        Orders will appear here when you click "Move to Delivery" in the admin panel.
                    </p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = orders.map(order => {
        // Use UUID as Tracking ID - show full UUID
        const trackingId = order.order_uuid;
        
        return `
        <tr class="order-row ${currentSelectedOrder?.order_uuid === order.order_uuid ? 'selected' : ''}">
            <td>
                <strong>${trackingId || 'N/A'}</strong>
            </td>
            <td>
                <div class="customer-cell">
                    <strong>${order.fullName || 'N/A'}</strong>
                    <small>${order.phone || ''}</small>
                </div>
            </td>
            <td>${order.address || 'N/A'}</td>
            <td>$${parseFloat(order.total || 0).toFixed(2)}</td>
            <td>
                <span class="status-badge status-${order.status ? order.status.toLowerCase().replace(' ', '-') : 'pending'}">
                    ${order.status || 'Pending'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action btn-view" onclick="selectOrder('${order.order_uuid}')">
                        View Details
                    </button>
                    ${order.status === 'Pending' ? `
                        <button class="btn-action btn-cooking" onclick="updateOrderStatus('${order.order_uuid}', 'Cooking')">
                            Cooking
                        </button>
                    ` : ''}
                    ${order.status === 'Cooking' ? `
                        <button class="btn-action btn-picked-up" onclick="updateOrderStatus('${order.order_uuid}', 'Picked Up')">
                            Picked Up
                        </button>
                    ` : ''}
                    ${order.status === 'Picked Up' ? `
                        <button class="btn-action btn-out-delivery" onclick="updateOrderStatus('${order.order_uuid}', 'Out for Delivery')">
                            Out for Delivery
                        </button>
                    ` : ''}
                    ${order.status === 'Out for Delivery' ? `
                        <button class="btn-action btn-delivered" onclick="updateOrderStatus('${order.order_uuid}', 'Delivered')">
                            Delivered
                        </button>
                    ` : ''}
                    ${order.status !== 'Delivered' && order.status !== 'Cancelled' ? `
                        <button class="btn-action btn-cancel" onclick="updateOrderStatus('${order.order_uuid}', 'Cancelled')" style="background: #e74c3c;">
                            Cancel
                        </button>
                    ` : ''}
                </div>
            </td>
        </tr>
        `;
    }).join('');
}

function displayDeliveryHistoryTable(orders) {
    const tbody = document.getElementById('historyTableBody');
    if (!tbody) {
        console.error("❌ historyTableBody not found");
        return;
    }
    
    if (orders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 40px;">
                    <div style="font-size: 48px; margin-bottom: 16px;">📋</div>
                    <h3>No Delivery History</h3>
                    <p style="color: #666; margin-top: 8px;">
                        Delivered and cancelled orders will appear here.
                    </p>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = orders.map(order => {
        const orderDate = new Date(order.created_at);
        const formattedDate = orderDate.toLocaleDateString() + ' ' + orderDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        // Use UUID for tracking ID
        const trackingId = order.order_uuid;
        
        return `
        <tr>
            <td>
                <strong>${trackingId || 'N/A'}</strong>
            </td>
            <td>
                <div class="customer-cell">
                    <strong>${order.fullName || 'N/A'}</strong>
                    <small>${order.phone || ''}</small>
                </div>
            </td>
            <td>${order.address || 'N/A'}</td>
            <td>$${parseFloat(order.total || 0).toFixed(2)}</td>
            <td>
                <span class="status-badge status-${order.status ? order.status.toLowerCase().replace(' ', '-') : 'delivered'}">
                    ${order.status || 'Delivered'}
                </span>
            </td>
            <td>${formattedDate}</td>
            <td>
                <button class="btn-action btn-view" onclick="viewDeliveryHistory('${order.order_uuid}')">
                    View Details
                </button>
            </td>
        </tr>
    `}).join('');
}

// ===========================
// Select Order and Show Details
// ===========================
function selectOrder(orderUuid) {
    // Find order in delivery_orders using UUID only
    currentSelectedOrder = allOrders.find(order => order.order_uuid === orderUuid);
    
    if (!currentSelectedOrder) {
        console.error("❌ Order not found:", orderUuid);
        alert("Order not found!");
        return;
    }
    
    // Update selected row styling
    document.querySelectorAll('.order-row').forEach(row => {
        row.classList.remove('selected');
    });
    
    const selectedRow = event.target.closest('tr');
    if (selectedRow) {
        selectedRow.classList.add('selected');
    }
    
    // Show modal with order details
    showOrderModal(currentSelectedOrder);
}

function viewDeliveryHistory(orderUuid) {
    const order = deliveryHistory.find(order => order.order_uuid === orderUuid);
    
    if (order) {
        showOrderModal(order);
    } else {
        alert("Order not found in delivery history!");
    }
}

function showOrderModal(order) {
    // Populate modal with order details - using UUID as Tracking ID
    const trackingId = order.order_uuid;
    
    document.getElementById('modal-order-id').textContent = trackingId || 'N/A';
    document.getElementById('modal-customer-name').textContent = order.fullName || 'N/A';
    document.getElementById('modal-customer-phone').textContent = order.phone || 'N/A';
    document.getElementById('modal-customer-email').textContent = order.email || 'N/A';
    document.getElementById('modal-customer-address').textContent = order.address || 'N/A';
    document.getElementById('modal-instructions').textContent = order.instructions || 'No special instructions';
    
    // Show order items if available
    const itemsList = document.getElementById('modal-items-list');
    if (order.order_items && typeof order.order_items === 'string') {
        // Parse JSON string if needed
        try {
            const orderItems = JSON.parse(order.order_items);
            if (orderItems && orderItems.length > 0) {
                itemsList.innerHTML = orderItems.map(item => `
                    <div class="order-item">
                        <span>${item.quantity || 1} x ${item.name}</span>
                        <span>$${parseFloat(item.total || (item.price * (item.quantity || 1)) || 0).toFixed(2)}</span>
                    </div>
                `).join('');
            } else {
                itemsList.innerHTML = '<div class="no-items">No items information available</div>';
            }
        } catch (e) {
            console.error('Error parsing order_items JSON:', e);
            itemsList.innerHTML = '<div class="no-items">Error loading items</div>';
        }
    } else if (order.items && Array.isArray(order.items)) {
        // Handle array format from API
        itemsList.innerHTML = order.items.map(item => `
            <div class="order-item">
                <span>${item.quantity || 1} x ${item.name}</span>
                <span>$${((item.price || 0) * (item.quantity || 1)).toFixed(2)}</span>
            </div>
        `).join('');
    } else {
        itemsList.innerHTML = '<div class="no-items">No items information available</div>';
    }
    
    // Calculate and show totals - use the data from API
    const subtotal = order.subtotal || 0;
    const tax = order.tax || subtotal * 0.1;
    const total = order.total || (parseFloat(subtotal) + parseFloat(tax));
    
    document.getElementById('modal-subtotal').textContent = parseFloat(subtotal).toFixed(2);
    document.getElementById('modal-tax').textContent = parseFloat(tax).toFixed(2);
    document.getElementById('modal-total').textContent = parseFloat(total).toFixed(2);
    
    // Timeline
    updateModalTimeline(order.status);
    
    // Update action buttons based on whether it's an active order or history
    const isActiveOrder = allOrders.some(activeOrder => activeOrder.order_uuid === order.order_uuid);
    updateModalActionButtons(order.status, isActiveOrder);
    
    // Show modal
    document.getElementById('orderModal').classList.add('active');
}

function closeModal() {
    document.getElementById('orderModal').classList.remove('active');
    currentSelectedOrder = null;
}

function updateModalTimeline(status) {
    const timeline = document.getElementById('modal-timeline');
    if (!timeline) return;
    
    const statusSteps = [
        { status: 'Pending', text: 'Order Received' },
        { status: 'Cooking', text: 'Cooking' },
        { status: 'Picked Up', text: 'Picked Up' },
        { status: 'Out for Delivery', text: 'Out for Delivery' },
        { status: 'Delivered', text: 'Delivered' },
        { status: 'Cancelled', text: 'Cancelled' }
    ];
    
    let timelineHTML = '';
    let foundCurrent = false;
    
    statusSteps.forEach(step => {
        const isCurrent = step.status === status && !foundCurrent;
        const isCompleted = statusSteps.findIndex(s => s.status === status) > 
                          statusSteps.findIndex(s => s.status === step.status);
        
        if (isCurrent) foundCurrent = true;
        
        timelineHTML += `
            <div class="timeline-item ${isCurrent ? 'current' : ''} ${isCompleted ? 'completed' : ''}">
                <div class="timeline-dot"></div>
                <div class="timeline-text">${step.text}</div>
            </div>
        `;
    });
    
    timeline.innerHTML = timelineHTML;
}

function updateModalActionButtons(status, isActiveOrder) {
    const btnCooking = document.querySelector('.modal-footer .btn-cooking');
    const btnPickedUp = document.querySelector('.modal-footer .btn-picked-up');
    const btnOutDelivery = document.querySelector('.modal-footer .btn-out-delivery');
    const btnDelivered = document.querySelector('.modal-footer .btn-delivered');
    const btnCall = document.querySelector('.modal-footer .btn-call');
    
    // Hide action buttons for history orders
    if (!isActiveOrder) {
        if (btnCooking) btnCooking.style.display = 'none';
        if (btnPickedUp) btnPickedUp.style.display = 'none';
        if (btnOutDelivery) btnOutDelivery.style.display = 'none';
        if (btnDelivered) btnDelivered.style.display = 'none';
        if (btnCall) btnCall.style.display = 'block';
        return;
    }
    
    // Show buttons for active orders
    if (btnCooking) btnCooking.style.display = 'block';
    if (btnPickedUp) btnPickedUp.style.display = 'block';
    if (btnOutDelivery) btnOutDelivery.style.display = 'block';
    if (btnDelivered) btnDelivered.style.display = 'block';
    if (btnCall) btnCall.style.display = 'block';
    
    // Update button states based on current status
    if (btnCooking) btnCooking.disabled = status === 'Cooking' || status === 'Picked Up' || status === 'Out for Delivery' || status === 'Delivered';
    if (btnPickedUp) btnPickedUp.disabled = status === 'Picked Up' || status === 'Out for Delivery' || status === 'Delivered';
    if (btnOutDelivery) btnOutDelivery.disabled = status === 'Out for Delivery' || status === 'Delivered';
    if (btnDelivered) btnDelivered.disabled = status === 'Delivered';
    
    // Update button text for disabled state
    if (status === 'Cooking') {
        if (btnCooking) btnCooking.textContent = '🍳 Already Cooking';
    } else if (status === 'Picked Up') {
        if (btnPickedUp) btnPickedUp.textContent = '📦 Already Picked Up';
    } else if (status === 'Out for Delivery') {
        if (btnOutDelivery) btnOutDelivery.textContent = '🚚 Already Out for Delivery';
    } else if (status === 'Delivered') {
        if (btnDelivered) btnDelivered.textContent = '✅ Already Delivered';
    } else {
        if (btnCooking) btnCooking.textContent = '🍳 Mark as Cooking';
        if (btnPickedUp) btnPickedUp.textContent = '📦 Mark as Picked Up';
        if (btnOutDelivery) btnOutDelivery.textContent = '🚚 Mark as Out for Delivery';
        if (btnDelivered) btnDelivered.textContent = '✅ Mark as Delivered';
    }
}




// ===========================
// Update Order Status via API
// ===========================
async function updateOrderStatus(orderUuid, status) {
    if (!confirm(`Are you sure you want to mark order ${orderUuid} as ${status}?`)) {
        return;
    } 

    try {
        const response = await fetch(`/api/admin/delivery-orders/${orderUuid}/status`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ status: status })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to update order status");
        }

        if (result.success) {
            alert(`✅ Order ${orderUuid} marked as ${status}`);
            
            // Refresh data
            loadDeliveryOrders();
            loadDeliveryHistory();
            
            // Close modal if open
            if (document.getElementById('orderModal').classList.contains('active')) {
                closeModal();
            }
        } else {
            alert(`❌ Error: ${result.message}`);
        }

    } catch (error) {
        console.error('❌ Error updating order status:', error);
        alert(`❌ Failed to update status: ${error.message}`);
    }
}





// Update status from modal buttons
function updateSelectedOrderStatus(newStatus) {
    if (!currentSelectedOrder) {
        alert('Please select an order first');
        return;
    }
    
    const orderUuid = currentSelectedOrder.order_uuid;
    updateOrderStatus(orderUuid, newStatus);
}

function callCustomer() {
    if (!currentSelectedOrder || !currentSelectedOrder.phone) {
        alert('No customer phone number available');
        return;
    }
    
    // Call customer using tel: link
    const phoneNumber = currentSelectedOrder.phone.replace(/\D/g, '');
    alert(`Calling customer: ${currentSelectedOrder.phone}`);
    window.open(`tel:${phoneNumber}`, '_self');
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        window.location.href = '/login.html';
    }
}

// Close modal when clicking outside
document.addEventListener('DOMContentLoaded', function() {
    const orderModal = document.getElementById('orderModal');
    
    if (orderModal) {
        orderModal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeModal();
            }
        });
    }
});
// Make sure your status buttons call updateOrderStatus
document.querySelectorAll('.status-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    const orderUuid = this.dataset.orderUuid;
    const newStatus = this.dataset.status;
    
    if (confirm(`Change status to ${newStatus}?`)) {
      updateOrderStatus(orderUuid, newStatus);
    }
  });
});

// Auto-refresh every 30 seconds
setInterval(() => {
    if (document.getElementById('active-orders')?.classList.contains('active')) {
        loadDeliveryOrders();
    }
}, 30000);















