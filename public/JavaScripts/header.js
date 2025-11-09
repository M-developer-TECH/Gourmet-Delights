// Header functionality - User panel and mobile menu
document.addEventListener("DOMContentLoaded", function() {
    console.log("✅ Header.js loaded successfully!");
    
    // User Panel Elements
    const userProfile = document.getElementById("userProfile");
    const userPanel = document.getElementById("userPanel");
    const closePanel = document.getElementById("closePanel");
    const avatar = document.getElementById("avatar");
    const usernameSpan = document.getElementById("username");
    const logoutBtn = document.getElementById("logoutBtn");

    console.log("Elements found:", {
        userProfile: !!userProfile,
        userPanel: !!userPanel,
        closePanel: !!closePanel,
        logoutBtn: !!logoutBtn
    });

    // Mobile Menu Elements
    const mobileMenu = document.getElementById("mobileMenu");
    const mobileNav = document.getElementById("mobileNav");

    // Cart Elements
    const cartIcon = document.getElementById("cartIcon");
    const cartSidebar = document.getElementById("cartSidebar");
    const closeCart = document.getElementById("closeCart");
    const overlay = document.getElementById("overlay");

    // Initialize user data
    function initializeUserData() {
        const username = localStorage.getItem("username") || "Guest";
        const userId = localStorage.getItem("userId");
        
        console.log("User data:", { username, userId });
        
        // Update UI based on login status
        updateUserInterface(username, userId);
    }

    // Update user interface based on login status
    function updateUserInterface(username, userId) {
        if (usernameSpan) usernameSpan.textContent = username;
        if (avatar) avatar.textContent = username.charAt(0).toUpperCase();
        
        // Update panel username and avatar
        const panelUsername = document.querySelector('.panel-username');
        const panelAvatar = document.querySelector('.panel-header .avatar.large');
        
        if (panelUsername) panelUsername.textContent = username;
        if (panelAvatar) panelAvatar.textContent = username.charAt(0).toUpperCase();

        // Show/hide login/signup buttons based on authentication
        const panelLinks = document.querySelector('.panel-links');
        if (panelLinks) {
            const loginLink = panelLinks.querySelector('a[href="/login"]');
            const signupLink = panelLinks.querySelector('a[href="/register"]');
            const ordersLink = panelLinks.querySelector('a[href="/user/orders"]');
            
            if (userId) {
                // User is logged in
                console.log("User logged in, updating panel...");
                if (loginLink) loginLink.style.display = 'none';
                if (signupLink) signupLink.style.display = 'none';
                if (ordersLink) ordersLink.style.display = 'block';
                if (logoutBtn) logoutBtn.style.display = 'block';
            } else {
                // User is not logged in
                console.log("User not logged in, updating panel...");
                if (loginLink) loginLink.style.display = 'block';
                if (signupLink) signupLink.style.display = 'block';
                if (ordersLink) ordersLink.style.display = 'none';
                if (logoutBtn) logoutBtn.style.display = 'none';
            }
        }
    }

    // Setup panel links functionality
    function setupPanelLinks() {
        const panelLinks = document.querySelectorAll('.panel-links a, .panel-links .logout-btn');
        console.log("Panel links found:", panelLinks.length);
        
        panelLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                console.log("Panel link clicked:", this.textContent);
                
                // Close the panel when any link is clicked
                if (userPanel) userPanel.classList.remove("active");
                if (overlay) overlay.classList.remove("active");
                
                // Handle specific link actions
                if (this.getAttribute('href') === '/user/orders') {
                    e.preventDefault();
                    const userId = localStorage.getItem('userId');
                    console.log("See All Orders clicked, userId:", userId);
                    if (userId) {
                        window.location.href = `/user/orders`;
                    } else {
                        alert('Please login first!');
                        window.location.href = '/login';
                    }
                }
                
                if (this.id === 'logoutBtn') {
                    e.preventDefault();
                    console.log("Logout clicked");
                    localStorage.removeItem("userId");
                    localStorage.removeItem("username");
                    localStorage.removeItem("userEmail");
                    window.location.href = "/";
                }
                
                // Let other links (login, register) work normally
            });
        });
    }

    // User Panel Functionality
    if (userProfile && userPanel) {
        userProfile.addEventListener("click", function(e) {
            console.log("User profile clicked");
            e.stopPropagation();
            userPanel.classList.add("active");
            if (overlay) overlay.classList.add("active");
        });
    }

    if (closePanel) {
        closePanel.addEventListener("click", function() {
            console.log("Close panel clicked");
            userPanel.classList.remove("active");
            if (overlay) overlay.classList.remove("active");
        });
    }

    // Close panel when clicking outside
    document.addEventListener("click", function(e) {
        if (userPanel && userPanel.classList.contains("active")) {
            if (!userPanel.contains(e.target) && !userProfile.contains(e.target)) {
                console.log("Clicked outside, closing panel");
                userPanel.classList.remove("active");
                if (overlay) overlay.classList.remove("active");
            }
        }
    });

    // Mobile Menu Functionality
    if (mobileMenu && mobileNav) {
        mobileMenu.addEventListener("click", function() {
            console.log("Mobile menu clicked");
            mobileNav.classList.toggle("active");
            if (overlay) overlay.classList.toggle("active");
        });
    }

    // Close mobile menu when clicking on a link
    const mobileNavLinks = document.querySelectorAll('.mobile-nav a');
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', function() {
            console.log("Mobile nav link clicked");
            mobileNav.classList.remove('active');
            if (overlay) overlay.classList.remove('active');
        });
    });

    // Cart Functionality
    if (cartIcon && cartSidebar) {
        cartIcon.addEventListener("click", function() {
            console.log("Cart icon clicked");
            cartSidebar.classList.add("active");
            if (overlay) overlay.classList.add("active");
        });
    }

    if (closeCart) {
        closeCart.addEventListener("click", function() {
            console.log("Close cart clicked");
            cartSidebar.classList.remove("active");
            if (overlay) overlay.classList.remove("active");
        });
    }

    // Overlay click to close all modals
    if (overlay) {
        overlay.addEventListener("click", function() {
            console.log("Overlay clicked");
            // Close user panel
            if (userPanel) userPanel.classList.remove("active");
            
            // Close mobile nav
            if (mobileNav) mobileNav.classList.remove("active");
            
            // Close cart sidebar
            if (cartSidebar) cartSidebar.classList.remove("active");
            
            overlay.classList.remove("active");
        });
    }

    // Initialize when page loads
    initializeUserData();
    setupPanelLinks();
    
    console.log("✅ Header initialization complete!");
});