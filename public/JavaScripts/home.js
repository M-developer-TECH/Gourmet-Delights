// // Menu Data - This will now be fetched from API
// let menuItems = [];

// // Function to proceed to checkout
// function proceedToCheckout() {
//     if (cart.length === 0) {
//         alert('Your cart is empty. Add some items before proceeding to checkout.');
//         return;
//     }
    
//     // Save cart to localStorage
//     localStorage.setItem('cart', JSON.stringify(cart));
    
//     // Redirect to checkout page
//     window.location.href = 'checkout.html';
// }

// // Cart functionality
// let cart = [];
// const cartIcon = document.getElementById('cartIcon');
// const cartSidebar = document.getElementById('cartSidebar');
// const closeCart = document.getElementById('closeCart');
// const overlay = document.getElementById('overlay');
// const cartItems = document.getElementById('cartItems');
// const cartTotal = document.getElementById('cartTotal');
// const cartCount = document.querySelector('.cart-count');
// const menuGrid = document.getElementById('menuGrid');
// const filterBtns = document.querySelectorAll('.filter-btn');
// const mobileMenu = document.getElementById('mobileMenu');
// const mobileNav = document.getElementById('mobileNav');
// const contactForm = document.getElementById('contactForm');

// // Variable to store current product for ordering
// let currentProduct = null;

// // ===========================
// // NEW: Fetch Products from API
// // ===========================
// async function fetchProducts() {
//     try {
//         console.log("🔄 Fetching products from API...");
//         const response = await fetch('/api/products');
        
//         if (!response.ok) {
//             throw new Error(`HTTP error! status: ${response.status}`);
//         }
        
//         const data = await response.json();
//         console.log("📦 Products data:", data);

//         if (data.success && data.products) {
//             // Transform API data to match your existing structure
//             menuItems = data.products.map(product => ({
//                 id: product.id,
//                 name: product.name,
//                 category: mapCategory(product.category),
//                 price: parseFloat(product.price),
//                 image: product.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80',
//                 description: product.description || 'Delicious food item prepared with care.',
//                 rating: 4.5, // Default rating since your API might not have this
//                 badge: getBadgeByCategory(product.category),
//                 availability: product.availability || 'available'
//             }));
            
//             console.log("✅ Transformed menu items:", menuItems);
//             initMenu();
//         } else {
//             throw new Error('Failed to load products from API');
//         }
//     } catch (error) {
//         console.error('❌ Error fetching products:', error);
//         // Fallback to sample data if API fails
//         menuItems = getSampleData();
//         initMenu();
//         showErrorNotification('Failed to load menu. Using sample data.');
//     }
// }

// // Map backend categories to frontend categories
// function mapCategory(backendCategory) {
//     const categoryMap = {
//         'appetizers': 'appetizers',
//         'main courses': 'mains',
//         'desserts': 'desserts',
//         'beverages': 'beverages',
//         'mains': 'mains',
//         'main': 'mains',
//         'appetizer': 'appetizers',
//         'dessert': 'desserts',
//         'beverage': 'beverages',
//         'drinks': 'beverages'
//     };
    
//     const normalizedCategory = (backendCategory || 'mains').toLowerCase().trim();
//     return categoryMap[normalizedCategory] || 'mains';
// }

// // Get badge based on category
// function getBadgeByCategory(category) {
//     const badgeMap = {
//         'appetizers': 'Starter',
//         'mains': 'Popular',
//         'desserts': 'Sweet',
//         'beverages': 'Refreshing'
//     };
    
//     const normalizedCategory = mapCategory(category);
//     return badgeMap[normalizedCategory] || 'Popular';
// }

// // Fallback sample data
// function getSampleData() {
//     return [
//         {
//             id: 1,
//             name: "Truffle Arancini",
//             category: "appetizers",
//             price: 12.99,
//             image: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1950&q=80",
//             description: "Crispy risotto balls with black truffle and mozzarella.",
//             rating: 4.8,
//             badge: "Chef's Choice",
//             availability: "available"
//         },
//         {
//             id: 2,
//             name: "Sample Main Course",
//             category: "mains",
//             price: 24.99,
//             image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1950&q=80",
//             description: "Delicious main course from our kitchen.",
//             rating: 4.5,
//             badge: "Popular",
//             availability: "available"
//         }
//     ];
// }

// // Show error notification
// function showErrorNotification(message) {
//     const notification = document.createElement('div');
//     notification.style.cssText = `
//         position: fixed;
//         top: 100px;
//         left: 50%;
//         transform: translateX(-50%);
//         background: #ff4444;
//         color: white;
//         padding: 15px 20px;
//         border-radius: 5px;
//         box-shadow: 0 4px 6px rgba(0,0,0,0.1);
//         z-index: 3000;
//         animation: slideInDown 0.5s ease;
//     `;
//     notification.innerHTML = `
//         <i class="fas fa-exclamation-triangle"></i> ${message}
//     `;
//     document.body.appendChild(notification);
    
//     setTimeout(() => {
//         notification.remove();
//     }, 5000);
// }

// // Initialize the menu
// function initMenu() {
//     menuGrid.innerHTML = '';
    
//     if (menuItems.length === 0) {
//         menuGrid.innerHTML = `
//             <div class="no-products" style="grid-column: 1 / -1; text-align: center; padding: 3rem;">
//                 <i class="fas fa-utensils" style="font-size: 3rem; color: #ddd; margin-bottom: 1rem;"></i>
//                 <h3>No products available</h3>
//                 <p>Check back later for our delicious menu items!</p>
//             </div>
//         `;
//         return;
//     }
    
//     menuItems.forEach(item => {
//         const menuItem = document.createElement('div');
//         menuItem.className = `menu-item ${item.category}`;
//         menuItem.setAttribute('data-id', item.id);
        
//         // Add out-of-stock class if unavailable
//         if (item.availability === 'unavailable') {
//             menuItem.classList.add('out-of-stock');
//         }
        
//         menuItem.innerHTML = `
//             <div class="item-img">
//                 <img src="${item.image}" alt="${item.name}" 
//                      onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">
//                 <span class="item-badge">${item.badge}</span>
//                 ${item.availability === 'unavailable' ? '<div class="out-of-stock-overlay">Out of Stock</div>' : ''}
//             </div>
//             <div class="item-content">
//                 <div class="item-header">
//                     <h3 class="item-title">${item.name}</h3>
//                     <span class="item-price">$${item.price.toFixed(2)}</span>
//                 </div>
//                 <p class="item-desc">${item.description}</p>
//                 <div class="item-footer">
//                     <div class="rating">
//                         ${generateStars(item.rating)}
//                     </div>
//                     <button class="add-to-cart" data-id="${item.id}" 
//                             ${item.availability === 'unavailable' ? 'disabled style="opacity: 0.5; cursor: not-allowed;"' : ''}>
//                         <i class="fas fa-plus"></i>
//                     </button>
//                 </div>
//             </div>
//         `;
//         menuGrid.appendChild(menuItem);
//     });
    
//     // Add event listeners to add-to-cart buttons
//     document.querySelectorAll('.add-to-cart').forEach(button => {
//         button.addEventListener('click', function(e) {
//             e.stopPropagation();
//             const itemId = parseInt(this.getAttribute('data-id'));
//             const item = menuItems.find(i => i.id === itemId);
            
//             if (item.availability === 'unavailable') {
//                 alert('This item is currently out of stock.');
//                 return;
//             }
            
//             addToCart(itemId);
//         });
//     });
    
//     // Add event listeners to menu items for product details
//     document.querySelectorAll('.menu-item').forEach(item => {
//         item.addEventListener('click', function() {
//             const itemId = parseInt(this.getAttribute('data-id'));
//             showProductDetails(itemId);
//         });
//     });
// }

// // Generate star rating
// function generateStars(rating) {
//     let stars = '';
//     const fullStars = Math.floor(rating);
//     const hasHalfStar = rating % 1 !== 0;
    
//     for (let i = 0; i < fullStars; i++) {
//         stars += '<i class="fas fa-star"></i>';
//     }
    
//     if (hasHalfStar) {
//         stars += '<i class="fas fa-star-half-alt"></i>';
//     }
    
//     const emptyStars = 5 - Math.ceil(rating);
//     for (let i = 0; i < emptyStars; i++) {
//         stars += '<i class="far fa-star"></i>';
//     }
    
//     return stars;
// }

// // Add item to cart
// function addToCart(itemId) {
//     const item = menuItems.find(i => i.id === itemId);
    
//     if (!item || item.availability === 'unavailable') {
//         alert('This item is not available for ordering.');
//         return;
//     }
    
//     const existingItem = cart.find(i => i.id === itemId);
    
//     if (existingItem) {
//         existingItem.quantity += 1;
//     } else {
//         cart.push({
//             ...item,
//             quantity: 1
//         });
//     }
    
//     updateCart();
//     showCartNotification(item.name);
// }

// // Update cart UI
// function updateCart() {
//     cartItems.innerHTML = '';
    
//     if (cart.length === 0) {
//         cartItems.innerHTML = `
//             <div class="empty-cart">
//                 <i class="fas fa-shopping-cart"></i>
//                 <p>Your cart is empty</p>
//             </div>
//         `;
        
//         // Disable checkout button when cart is empty
//         const checkoutBtn = document.querySelector('.checkout-btn');
//         if (checkoutBtn) {
//             checkoutBtn.style.opacity = '0.5';
//             checkoutBtn.style.cursor = 'not-allowed';
//             checkoutBtn.onclick = null;
//         }
//     } else {
//         cart.forEach(item => {
//             const cartItem = document.createElement('div');
//             cartItem.className = 'cart-item';
//             cartItem.innerHTML = `
//                 <div class="cart-item-img">
//                     <img src="${item.image}" alt="${item.name}" 
//                          onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'">
//                 </div>
//                 <div class="cart-item-details">
//                     <h4 class="cart-item-title">${item.name}</h4>
//                     <p class="cart-item-price">$${item.price.toFixed(2)}</p>
//                     <div class="cart-item-controls">
//                         <button class="quantity-btn decrease" data-id="${item.id}">
//                             <i class="fas fa-minus"></i>
//                         </button>
//                         <span class="item-quantity">${item.quantity}</span>
//                         <button class="quantity-btn increase" data-id="${item.id}">
//                             <i class="fas fa-plus"></i>
//                         </button>
//                         <button class="remove-item" data-id="${item.id}">
//                             <i class="fas fa-trash"></i>
//                         </button>
//                     </div>
//                 </div>
//             `;
//             cartItems.appendChild(cartItem);
//         });
        
//         // Add event listeners to cart controls
//         document.querySelectorAll('.increase').forEach(button => {
//             button.addEventListener('click', function() {
//                 const itemId = parseInt(this.getAttribute('data-id'));
//                 increaseQuantity(itemId);
//             });
//         });
        
//         document.querySelectorAll('.decrease').forEach(button => {
//             button.addEventListener('click', function() {
//                 const itemId = parseInt(this.getAttribute('data-id'));
//                 decreaseQuantity(itemId);
//             });
//         });
        
//         document.querySelectorAll('.remove-item').forEach(button => {
//             button.addEventListener('click', function() {
//                 const itemId = parseInt(this.getAttribute('data-id'));
//                 removeFromCart(itemId);
//             });
//         });
        
//         // Enable checkout button when cart has items
//         const checkoutBtn = document.querySelector('.checkout-btn');
//         if (checkoutBtn) {
//             checkoutBtn.style.opacity = '1';
//             checkoutBtn.style.cursor = 'pointer';
//             checkoutBtn.onclick = proceedToCheckout;
//         }
//     }
    
//     // Update cart total and count
//     const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
//     cartTotal.textContent = `$${total.toFixed(2)}`;
//     cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
// }

// // Increase item quantity
// function increaseQuantity(itemId) {
//     const item = cart.find(i => i.id === itemId);
//     if (item) {
//         item.quantity += 1;
//         updateCart();
//     }
// }

// // Decrease item quantity
// function decreaseQuantity(itemId) {
//     const item = cart.find(i => i.id === itemId);
//     if (item) {
//         if (item.quantity > 1) {
//             item.quantity -= 1;
//         } else {
//             removeFromCart(itemId);
//             return;
//         }
//         updateCart();
//     }
// }

// // Remove item from cart
// function removeFromCart(itemId) {
//     cart = cart.filter(item => item.id !== itemId);
//     updateCart();
// }

// // Show cart notification
// function showCartNotification(itemName) {
//     const notification = document.createElement('div');
//     notification.style.cssText = `
//         position: fixed;
//         top: 100px;
//         right: 20px;
//         background: linear-gradient(to right, var(--primary), var(--secondary));
//         color: white;
//         padding: 15px 20px;
//         border-radius: 5px;
//         box-shadow: var(--shadow);
//         z-index: 3000;
//         animation: slideInRight 0.5s ease, fadeOut 0.5s ease 2.5s forwards;
//     `;
//     notification.innerHTML = `
//         <i class="fas fa-check-circle"></i> ${itemName} added to cart!
//     `;
//     document.body.appendChild(notification);
    
//     setTimeout(() => {
//         notification.remove();
//     }, 3000);
// }

// // Filter menu items
// filterBtns.forEach(button => {
//     button.addEventListener('click', function() {
//         // Remove active class from all buttons
//         filterBtns.forEach(btn => btn.classList.remove('active'));
//         // Add active class to clicked button
//         this.classList.add('active');
        
//         const filter = this.getAttribute('data-filter');
//         const menuItems = document.querySelectorAll('.menu-item');
        
//         menuItems.forEach(item => {
//             if (filter === 'all' || item.classList.contains(filter)) {
//                 item.style.display = 'block';
//                 item.style.animation = 'fadeInUp 0.5s ease';
//             } else {
//                 item.style.display = 'none';
//             }
//         });
//     });
// });

// // Toggle cart sidebar
// cartIcon.addEventListener('click', () => {
//     cartSidebar.classList.add('active');
//     overlay.classList.add('active');
//     document.body.style.overflow = 'hidden';
// });

// closeCart.addEventListener('click', () => {
//     cartSidebar.classList.remove('active');
//     overlay.classList.remove('active');
//     document.body.style.overflow = 'auto';
// });

// overlay.addEventListener('click', () => {
//     cartSidebar.classList.remove('active');
//     overlay.classList.remove('active');
//     document.body.style.overflow = 'auto';
//     if (mobileNav) mobileNav.classList.remove('active');
// });

// // Mobile menu toggle
// if (mobileMenu && mobileNav) {
//     mobileMenu.addEventListener('click', () => {
//         mobileNav.classList.toggle('active');
//         overlay.classList.toggle('active');
//         document.body.style.overflow = mobileNav.classList.contains('active') ? 'hidden' : 'auto';
//     });
// }

// // Contact form submission
// contactForm.addEventListener("submit", async function (e) {
//   e.preventDefault();

//   const name = document.getElementById("name").value.trim();
//   const email = document.getElementById("email").value.trim();
//   const message = document.getElementById("message").value.trim();

//   if (!name || !email || !message) {
//     alert("⚠️ Please fill out all fields before sending your message.");
//     return;
//   }

//   try {
//     const response = await fetch("http://localhost:3000/api/message", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ name, email, message }),
//     });

//     const data = await response.json();

//     if (data.success) {
//       alert("✅ Message sent successfully!");
//       contactForm.reset();
//     } else {
//       alert("⚠️ " + data.message);
//     }
//   } catch (err) {
//     console.error("Error:", err);
//     alert("❌ Server error. Please try again later.");
//   }
// });

// // Smooth scrolling for navigation links
// document.querySelectorAll('a[href^="#"]').forEach(anchor => {
//     anchor.addEventListener('click', function (e) {
//         e.preventDefault();
        
//         const targetId = this.getAttribute('href');
//         if (targetId === '#') return;
        
//         const targetElement = document.querySelector(targetId);
//         if (targetElement) {
//             window.scrollTo({
//                 top: targetElement.offsetTop - 80,
//                 behavior: 'smooth'
//             });
            
//             if (mobileNav) {
//                 mobileNav.classList.remove('active');
//                 overlay.classList.remove('active');
//                 document.body.style.overflow = 'auto';
//             }
//         }
//     });
// });

// // NEW FUNCTIONS FOR PRODUCT DETAILS AND ORDER FORM

// // Show product details modal
// function showProductDetails(itemId) {
//     const item = menuItems.find(i => i.id === itemId);
//     if (!item) return;
    
//     document.getElementById('modalProductImage').src = item.image;
//     document.getElementById('modalProductName').textContent = item.name;
//     document.getElementById('modalProductPrice').textContent = `$${item.price.toFixed(2)}`;
//     document.getElementById('modalProductBadge').textContent = item.badge;
//     document.getElementById('modalProductDescription').textContent = item.description;
//     document.getElementById('modalProductRating').innerHTML = generateStars(item.rating);
    
//     // Store the current product for the order form
//     currentProduct = item;
    
//     // Update order button based on availability
//     const orderNowBtn = document.getElementById('orderNowBtn');
//     if (item.availability === 'unavailable') {
//         orderNowBtn.textContent = 'Out of Stock';
//         orderNowBtn.disabled = true;
//         orderNowBtn.style.backgroundColor = '#ccc';
//     } else {
//         orderNowBtn.textContent = 'Add to Cart';
//         orderNowBtn.disabled = false;
//         orderNowBtn.style.backgroundColor = '';
//     }
    
//     // Show the modal
//     document.getElementById('productModal').classList.add('active');
//     document.body.style.overflow = 'hidden';
// }

// // Close product modal
// document.getElementById('closeProductModal').addEventListener('click', function() {
//     document.getElementById('productModal').classList.remove('active');
//     document.body.style.overflow = 'auto';
// });

// document.getElementById('orderNowBtn').addEventListener('click', function() {
//     if (currentProduct && currentProduct.availability !== 'unavailable') {
//         addToCart(currentProduct.id);
//         document.getElementById('productModal').classList.remove('active');
//     }
// });

// function orderNow(item) {
//   // Store selected item in localStorage (so checkout can use it)
//   localStorage.setItem("orderNowItem", JSON.stringify(item));

//   // Redirect to checkout page
//   window.location.href = "checkout.html";
// }

// // Close order modal
// document.getElementById('closeOrderModal').addEventListener('click', function() {
//     document.getElementById('orderModal').classList.remove('active');
//     document.body.style.overflow = 'auto';
// });

// // Order form submission
// document.getElementById('orderForm').addEventListener('submit', function(e) {
//     e.preventDefault();
    
//     // Get form values
//     const name = document.getElementById('customerName').value;
//     const email = document.getElementById('customerEmail').value;
//     const phone = document.getElementById('customerPhone').value;
//     const address = document.getElementById('customerAddress').value;
//     const city = document.getElementById('customerCity').value;
//     const notes = document.getElementById('orderNotes').value;
    
//     // In a real application, you would send this data to a server
//     console.log('Order Details:', {
//         product: currentProduct.name,
//         price: currentProduct.price,
//         customer: {
//             name,
//             email,
//             phone,
//             address,
//             city
//         },
//         notes
//     });
    
//     // Show confirmation
//     document.getElementById('orderModal').classList.remove('active');
//     document.getElementById('orderConfirmationModal').classList.add('active');
    
//     // Reset form
//     this.reset();
// });

// // Close confirmation modal
// document.getElementById('closeConfirmationModal').addEventListener('click', function() {
//     document.getElementById('orderConfirmationModal').classList.remove('active');
//     document.body.style.overflow = 'auto';
// });

// // Close modals when clicking outside
// document.querySelectorAll('.product-modal, .order-modal').forEach(modal => {
//     modal.addEventListener('click', function(e) {
//         if (e.target === this) {
//             this.classList.remove('active');
//             document.body.style.overflow = 'auto';
//         }
//     });
// });

// // Initialize the website
// document.addEventListener('DOMContentLoaded', () => {
//     // Fetch products from API instead of using hardcoded data
//     fetchProducts();
//     updateCart();
    
//     // Add CSS for notification animations
//     const style = document.createElement('style');
//     style.textContent = `
//         @keyframes slideInRight {
//             from {
//                 transform: translateX(100%);
//                 opacity: 0;
//             }
//             to {
//                 transform: translateX(0);
//                 opacity: 1;
//             }
//         }
        
//         @keyframes slideInDown {
//             from {
//                 transform: translate(-50%, -100%);
//                 opacity: 0;
//             }
//             to {
//                 transform: translate(-50%, 0);
//                 opacity: 1;
//             }
//         }
        
//         @keyframes fadeOut {
//             from {
//                 opacity: 1;
//             }
//             to {
//                 opacity: 0;
//             }
//         }
        
//         .out-of-stock-overlay {
//             position: absolute;
//             top: 10px;
//             right: 10px;
//             background: rgba(220, 53, 69, 0.9);
//             color: white;
//             padding: 5px 10px;
//             border-radius: 20px;
//             font-size: 0.8rem;
//             font-weight: 600;
//             z-index: 2;
//         }
        
//         .no-products {
//             grid-column: 1 / -1;
//             text-align: center;
//             padding: 3rem;
//             color: #666;
//         }
//     `;
//     document.head.appendChild(style);
// });

// function placeOrder() {
//     // ✅ Check if user is logged in
//     const userId = localStorage.getItem("userId");
//     if (!userId) {
//         alert("Please login first to place an order!");
//         window.location.href = "/login";
//         return;
//     }

//     // Then continue normally
//     const fullName = document.getElementById('fullName').value;
//     const email = document.getElementById('email').value;
//     const phone = document.getElementById('phone').value;
//     const address = document.getElementById('address').value;
//     const city = document.getElementById('city').value;
//     const instructions = document.getElementById('instructions').value;    

//     const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
//     const tax = subtotal * 0.1;
//     const total = subtotal + tax;   

//     const order = {
//         customer: { fullName, email, phone, address, city, instructions },
//         items: [...cart],
//         subtotal,
//         tax,
//         total,
//         userId
//     };

//     // send to backend
//     fetch('/api/orders', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(order)
//     })
//     .then(res => res.json())
//     .then(data => {
//         alert('✅ Order placed successfully!');
//         localStorage.removeItem('cart');
//         window.location.href = 'index.html';
//     })
//     .catch(err => {
//         console.error('❌ Error sending order:', err);
//         alert('Something went wrong while placing the order.');
//     }); 
// }

// document.addEventListener("DOMContentLoaded", function () {
//   const form = document.querySelector(".footer-column form");

//   if (form) {
//     form.addEventListener("submit", async function (e) {
//       e.preventDefault();

//       const email = form.querySelector("input[type='email']").value.trim();
//       if (!email) {
//         alert("Please enter your email.");
//         return;
//       }

//       try {
//         const response = await fetch("/api/subscribe", {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ email }),
//         });

//         const data = await response.json();

//         if (data.success) {
//           alert("✅ Subscribed successfully!");
//           form.reset();
//         } else {
//           alert("⚠️ " + data.message);
//         }
//       } catch (error) {
//         console.error("Error:", error);
//         alert("❌ Something went wrong, please try again later.");
//       }
//     });
//   }
// });
// Main page functionality - Menu, Cart, Orders
document.addEventListener("DOMContentLoaded", function() {
    // Global variables
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    let products = [];

    // DOM Elements
    const menuGrid = document.getElementById('menuGrid');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const cartCount = document.querySelector('.cart-count');
    const proceedToCheckout = document.getElementById('proceedToCheckout');

    // Modal Elements
    const productModal = document.getElementById('productModal');
    const orderModal = document.getElementById('orderModal');
    const orderConfirmationModal = document.getElementById('orderConfirmationModal');
    const overlay = document.getElementById('overlay');

    // Product Modal Elements
    const modalProductImage = document.getElementById('modalProductImage');
    const modalProductName = document.getElementById('modalProductName');
    const modalProductPrice = document.getElementById('modalProductPrice');
    const modalProductBadge = document.getElementById('modalProductBadge');
    const modalProductDescription = document.getElementById('modalProductDescription');
    const modalProductRating = document.getElementById('modalProductRating');
    const orderNowBtn = document.getElementById('orderNowBtn');
    const closeProductModal = document.getElementById('closeProductModal');

    // Order Modal Elements
    const orderSummaryItems = document.getElementById('orderSummaryItems');
    const orderForm = document.getElementById('orderForm');
    const closeOrderModal = document.getElementById('closeOrderModal');

    // Confirmation Modal Elements
    const closeConfirmationModal = document.getElementById('closeConfirmationModal');

    // Sample menu data (in production, this would come from your API)
    const sampleProducts = [
        {
            id: 1,
            name: "Margherita Pizza",
            price: 12.99,
            category: "mains",
            image: "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            description: "Classic pizza with fresh tomatoes, mozzarella, and basil",
            rating: "★★★★★",
            badge: "Popular"
        },
        {
            id: 2,
            name: "Caesar Salad",
            price: 8.99,
            category: "appetizers",
            image: "https://images.unsplash.com/photo-1546793665-c74683f339c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            description: "Fresh romaine lettuce with Caesar dressing, croutons, and parmesan",
            rating: "★★★★☆",
            badge: "Healthy"
        },
        {
            id: 3,
            name: "Chocolate Lava Cake",
            price: 6.99,
            category: "desserts",
            image: "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            description: "Warm chocolate cake with a molten chocolate center",
            rating: "★★★★★",
            badge: "Chef's Choice"
        },
        {
            id: 4,
            name: "Fresh Orange Juice",
            price: 3.99,
            category: "beverages",
            image: "https://images.unsplash.com/photo-1613478223719-2ab802602423?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            description: "Freshly squeezed orange juice",
            rating: "★★★★☆",
            badge: "Fresh"
        },
        {
            id: 5,
            name: "Grilled Salmon",
            price: 18.99,
            category: "mains",
            image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            description: "Atlantic salmon with lemon butter sauce and seasonal vegetables",
            rating: "★★★★★",
            badge: "Premium"
        },
        {
            id: 6,
            name: "Tiramisu",
            price: 7.99,
            category: "desserts",
            image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            description: "Classic Italian dessert with coffee-soaked ladyfingers and mascarpone",
            rating: "★★★★★",
            badge: "Italian"
        }
    ];

    // Initialize the application
    function init() {
        loadProducts();
        setupEventListeners();
        updateCartDisplay();
        setupContactForm();
        setupSubscribeForm();
    }

    // Load products from API or use sample data
    function loadProducts() {
        // In production, you would fetch from your API
        // fetch('/api/products')
        //     .then(response => response.json())
        //     .then(data => {
        //         products = data.products;
        //         displayProducts(products);
        //     })
        //     .catch(error => {
        //         console.error('Error loading products:', error);
        //         // Fallback to sample data
        //         products = sampleProducts;
        //         displayProducts(products);
        //     });

        products = sampleProducts;
        displayProducts(products);
    }

    // Display products in the menu grid
    function displayProducts(productsToShow) {
        if (!menuGrid) return;

        menuGrid.innerHTML = '';

        productsToShow.forEach(product => {
            const menuItem = document.createElement('div');
            menuItem.className = 'menu-item';
            menuItem.setAttribute('data-category', product.category);
            menuItem.innerHTML = `
                <div class="item-img">
                    <img src="${product.image}" alt="${product.name}">
                    ${product.badge ? `<div class="item-badge">${product.badge}</div>` : ''}
                </div>
                <div class="item-content">
                    <div class="item-header">
                        <h3 class="item-title">${product.name}</h3>
                        <span class="item-price">$${product.price.toFixed(2)}</span>
                    </div>
                    <p class="item-desc">${product.description}</p>
                    <div class="item-footer">
                        <div class="rating">${product.rating}</div>
                        <button class="add-to-cart" data-product-id="${product.id}">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
            `;

            // Add click event to show product details
            menuItem.addEventListener('click', (e) => {
                if (!e.target.classList.contains('add-to-cart')) {
                    showProductDetails(product);
                }
            });

            // Add to cart button
            const addToCartBtn = menuItem.querySelector('.add-to-cart');
            addToCartBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                addToCart(product);
            });

            menuGrid.appendChild(menuItem);
        });
    }

    // Show product details in modal
    function showProductDetails(product) {
        if (!productModal || !modalProductImage) return;

        modalProductImage.src = product.image;
        modalProductImage.alt = product.name;
        modalProductName.textContent = product.name;
        modalProductPrice.textContent = `$${product.price.toFixed(2)}`;
        modalProductBadge.textContent = product.badge || 'Featured';
        modalProductDescription.textContent = product.description;
        modalProductRating.innerHTML = product.rating;

        // Update add to cart button
        orderNowBtn.onclick = () => {
            addToCart(product);
            closeModal(productModal);
        };

        openModal(productModal);
    }

    // Add product to cart
    function addToCart(product) {
        const existingItem = cart.find(item => item.id === product.id);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }

        saveCart();
        updateCartDisplay();
        showNotification(`${product.name} added to cart!`);
    }

    // Remove item from cart
    function removeFromCart(productId) {
        cart = cart.filter(item => item.id !== productId);
        saveCart();
        updateCartDisplay();
    }

    // Update item quantity in cart
    function updateQuantity(productId, change) {
        const item = cart.find(item => item.id === productId);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                removeFromCart(productId);
            } else {
                saveCart();
                updateCartDisplay();
            }
        }
    }

    // Save cart to localStorage
    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    // Update cart display
    function updateCartDisplay() {
        if (!cartItems || !cartTotal || !cartCount) return;

        // Update cart items
        if (cart.length === 0) {
            cartItems.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Your cart is empty</p>
                </div>
            `;
            proceedToCheckout.disabled = true;
        } else {
            cartItems.innerHTML = '';
            cart.forEach(item => {
                const cartItem = document.createElement('div');
                cartItem.className = 'cart-item';
                cartItem.innerHTML = `
                    <div class="cart-item-img">
                        <img src="${item.image}" alt="${item.name}">
                    </div>
                    <div class="cart-item-details">
                        <h4 class="cart-item-title">${item.name}</h4>
                        <p class="cart-item-price">$${item.price.toFixed(2)}</p>
                        <div class="cart-item-controls">
                            <button class="quantity-btn minus" data-id="${item.id}">-</button>
                            <span class="item-quantity">${item.quantity}</span>
                            <button class="quantity-btn plus" data-id="${item.id}">+</button>
                            <button class="remove-item" data-id="${item.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `;
                cartItems.appendChild(cartItem);
            });

            proceedToCheckout.disabled = false;

            // Add event listeners to cart item buttons
            cartItems.querySelectorAll('.quantity-btn.minus').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const productId = parseInt(e.target.closest('button').dataset.id);
                    updateQuantity(productId, -1);
                });
            });

            cartItems.querySelectorAll('.quantity-btn.plus').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const productId = parseInt(e.target.closest('button').dataset.id);
                    updateQuantity(productId, 1);
                });
            });

            cartItems.querySelectorAll('.remove-item').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const productId = parseInt(e.target.closest('button').dataset.id);
                    removeFromCart(productId);
                });
            });
        }

        // Update cart total
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotal.textContent = `$${total.toFixed(2)}`;

        // Update cart count
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
    }

    // Setup event listeners
    function setupEventListeners() {
        // Filter buttons
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all buttons
                filterBtns.forEach(b => b.classList.remove('active'));
                // Add active class to clicked button
                btn.classList.add('active');
                
                const filter = btn.dataset.filter;
                filterProducts(filter);
            });
        });

        // Proceed to checkout
        if (proceedToCheckout) {
            proceedToCheckout.addEventListener('click', showOrderForm);
        }

        // Modal close buttons
        if (closeProductModal) {
            closeProductModal.addEventListener('click', () => closeModal(productModal));
        }

        if (closeOrderModal) {
            closeOrderModal.addEventListener('click', () => closeModal(orderModal));
        }

        if (closeConfirmationModal) {
            closeConfirmationModal.addEventListener('click', () => {
                closeModal(orderConfirmationModal);
                // Clear cart after successful order
                cart = [];
                saveCart();
                updateCartDisplay();
            });
        }

        // Order form submission
        if (orderForm) {
            orderForm.addEventListener('submit', handleOrderSubmission);
        }
    }

    // Filter products by category
    function filterProducts(filter) {
        let filteredProducts = products;
        
        if (filter !== 'all') {
            filteredProducts = products.filter(product => product.category === filter);
        }
        
        displayProducts(filteredProducts);
    }

    // Show order form
    function showOrderForm() {
        if (cart.length === 0) return;

        // Update order summary
        if (orderSummaryItems) {
            orderSummaryItems.innerHTML = '';
            cart.forEach(item => {
                const summaryItem = document.createElement('div');
                summaryItem.className = 'order-summary-item';
                summaryItem.innerHTML = `
                    <span>${item.name} x${item.quantity}</span>
                    <span>$${(item.price * item.quantity).toFixed(2)}</span>
                `;
                orderSummaryItems.appendChild(summaryItem);
            });

            // Add total
            const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const tax = total * 0.08; // 8% tax
            const finalTotal = total + tax;

            const totalItem = document.createElement('div');
            totalItem.className = 'order-summary-item';
            totalItem.innerHTML = `
                <span><strong>Total</strong></span>
                <span><strong>$${finalTotal.toFixed(2)}</strong></span>
            `;
            orderSummaryItems.appendChild(totalItem);
        }

        // Pre-fill form with user data if available
        const userId = localStorage.getItem('userId');
        const username = localStorage.getItem('username');
        const userEmail = localStorage.getItem('userEmail');

        if (userId && username) {
            const customerName = document.getElementById('customerName');
            const customerEmail = document.getElementById('customerEmail');
            
            if (customerName) customerName.value = username;
            if (customerEmail && userEmail) customerEmail.value = userEmail;
        }

        openModal(orderModal);
    }

    // Handle order form submission
    function handleOrderSubmission(e) {
        e.preventDefault();

        const customer = {
            fullName: document.getElementById('customerName').value,
            email: document.getElementById('customerEmail').value,
            phone: document.getElementById('customerPhone').value,
            address: document.getElementById('customerAddress').value,
            city: document.getElementById('customerCity').value,
            instructions: document.getElementById('orderNotes').value
        };

        const userId = localStorage.getItem('userId');
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * 0.08;
        const total = subtotal + tax;

        const orderData = {
            customer,
            items: cart,
            subtotal: subtotal.toFixed(2),
            tax: tax.toFixed(2),
            total: total.toFixed(2),
            userId: userId || null
        };

        // Send order to server
        fetch('/api/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        })
        .then(response => response.json())
        .then(data => {
            closeModal(orderModal);
            openModal(orderConfirmationModal);
            console.log('Order placed successfully:', data);
        })
        .catch(error => {
            console.error('Error placing order:', error);
            alert('There was an error placing your order. Please try again.');
        });
    }

    // Contact form handler
    function setupContactForm() {
        const contactForm = document.getElementById('contactForm');
        if (contactForm) {
            contactForm.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const formData = {
                    name: document.getElementById('name').value,
                    email: document.getElementById('email').value,
                    message: document.getElementById('message').value
                };

                fetch('/api/message', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        alert('Message sent successfully!');
                        contactForm.reset();
                    } else {
                        alert('Error sending message: ' + data.message);
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    alert('There was an error sending your message.');
                });
            });
        }
    }

    // Subscribe form handler
    function setupSubscribeForm() {
        const subscribeForm = document.getElementById('subscribeForm');
        const subscribeMessage = document.getElementById('subscribeMessage');
        
        if (subscribeForm) {
            subscribeForm.addEventListener('submit', function(e) {
                e.preventDefault();
                
                const email = document.getElementById('subscribeEmail').value;

                fetch('/api/subscribe', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email })
                })
                .then(response => response.json())
                .then(data => {
                    if (subscribeMessage) {
                        subscribeMessage.textContent = data.message;
                        subscribeMessage.style.color = data.success ? 'green' : 'red';
                    }
                    
                    if (data.success) {
                        subscribeForm.reset();
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    if (subscribeMessage) {
                        subscribeMessage.textContent = 'Error subscribing. Please try again.';
                        subscribeMessage.style.color = 'red';
                    }
                });
            });
        }
    }

    // Modal functions
    function openModal(modal) {
        if (modal && overlay) {
            modal.classList.add('active');
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeModal(modal) {
        if (modal && overlay) {
            modal.classList.remove('active');
            
            // Only remove overlay if no other modals are open
            const openModals = document.querySelectorAll('.product-modal.active, .order-modal.active, .cart-sidebar.active, .slide-panel.active');
            if (openModals.length === 0) {
                overlay.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
    }

    // Notification function
    function showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: var(--primary);
            color: white;
            padding: 12px 20px;
            border-radius: 5px;
            box-shadow: var(--shadow);
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    // Initialize the application
    init();
});