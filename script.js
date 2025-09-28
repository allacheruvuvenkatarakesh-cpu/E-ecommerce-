// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyA7jSGzF2487IRTgueQghXdvbo3mSIhkzg",
    authDomain: "ecommerce-899d8.firebaseapp.com",
    projectId: "ecommerce-899d8",
    storageBucket: "ecommerce-899d8.firebasestorage.app",
    messagingSenderId: "1039604717517",
    appId: "1:1039604717517:web:ce0a3426177300201f9684",
    measurementId: "G-XLJLNTPZWS"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Global Variables
let currentUser = null;
let cart = [];
let wishlist = [];
let products = [];
let filteredProducts = [];
let currentView = 'grid';
let searchQuery = '';

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    // Check authentication state
    auth.onAuthStateChanged((user) => {
        if (user) {
            currentUser = user;
            updateNavigation();
            loadUserData();
        } else {
            currentUser = null;
            updateNavigation();
        }
    });

    // Load products
    loadProducts();

    // Set up event listeners
    setupEventListeners();
    
    // Initialize Pro Max features
    initializeProMaxFeatures();
});

// Initialize Pro Max Features
function initializeProMaxFeatures() {
    // Add scroll effect to navbar
    window.addEventListener('scroll', handleNavbarScroll);
    
    // Initialize wishlist from localStorage
    loadWishlistFromStorage();
    
    // Add smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
}

// Handle navbar scroll effect
function handleNavbarScroll() {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
}

// Event Listeners
function setupEventListeners() {
    // Login form
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    
    // Register form
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    
    // Admin login form
    document.getElementById('admin-login-form').addEventListener('submit', handleAdminLogin);
    
    // Add product form
    document.getElementById('add-product-form').addEventListener('submit', handleAddProduct);
}

// Navigation Functions
function updateNavigation() {
    const navAuth = document.getElementById('nav-auth');
    const navUser = document.getElementById('nav-user');
    
    if (currentUser) {
        navAuth.style.display = 'none';
        navUser.style.display = 'flex';
    } else {
        navAuth.style.display = 'flex';
        navUser.style.display = 'none';
    }
}

function showPage(pageId) {
    // Hide all pages
    const pages = document.querySelectorAll('.page');
    pages.forEach(page => page.classList.remove('active'));
    
    // Show selected page
    document.getElementById(pageId).classList.add('active');
}

function showHome() {
    showPage('home-page');
}

function showLogin() {
    showPage('login-page');
}

function showRegister() {
    showPage('register-page');
}

function showProducts() {
    showPage('products-page');
    loadProducts();
}

function showProductDetail(productId) {
    showPage('product-detail-page');
    loadProductDetail(productId);
}

function showCart() {
    showPage('cart-page');
    loadCart();
}

function showCheckout() {
    showPage('checkout-page');
    loadCheckout();
}

function showUserDashboard() {
    showPage('user-dashboard-page');
    loadUserOrders();
}

function showAdminLogin() {
    showPage('admin-login-page');
}

function showAdminDashboard() {
    showPage('admin-dashboard-page');
    showAdminProducts();
}

function showAddProduct() {
    showPage('add-product-page');
}

// Authentication Functions
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    try {
        await auth.signInWithEmailAndPassword(email, password);
        showNotification('Login successful!');
        showHome();
    } catch (error) {
        showNotification('Login failed: ' + error.message, 'error');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const phone = document.getElementById('register-phone').value;
    const address = document.getElementById('register-address').value;
    
    try {
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Save user data to Firestore
        await db.collection('users').doc(user.uid).set({
            name: name,
            email: email,
            phone: phone,
            address: address,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        showNotification('Registration successful!');
        showHome();
    } catch (error) {
        showNotification('Registration failed: ' + error.message, 'error');
    }
}

async function handleAdminLogin(e) {
    e.preventDefault();
    const email = document.getElementById('admin-email').value;
    const password = document.getElementById('admin-password').value;
    
    try {
        await auth.signInWithEmailAndPassword(email, password);
        
        // Check if user is admin
        const userDoc = await db.collection('users').doc(currentUser.uid).get();
        if (userDoc.exists && userDoc.data().isAdmin) {
            showNotification('Admin login successful!');
            showAdminDashboard();
        } else {
            await auth.signOut();
            showNotification('Access denied. Admin privileges required.', 'error');
        }
    } catch (error) {
        showNotification('Admin login failed: ' + error.message, 'error');
    }
}

function logout() {
    auth.signOut();
    cart = [];
    showNotification('Logged out successfully!');
    showHome();
}

// Product Functions
async function loadProducts() {
    try {
        const snapshot = await db.collection('products').get();
        products = [];
        snapshot.forEach(doc => {
            products.push({ id: doc.id, ...doc.data() });
        });
        displayProducts();
    } catch (error) {
        console.error('Error loading products:', error);
        showNotification('Error loading products', 'error');
    }
}

function displayProducts() {
    const productsGrid = document.getElementById('products-grid');
    productsGrid.innerHTML = '';
    
    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">$${product.price}</div>
                <div class="product-actions">
                    <button class="btn-add-cart" onclick="addToCart('${product.id}')">Add to Cart</button>
                    <button class="btn-secondary" onclick="showProductDetail('${product.id}')">View Details</button>
                </div>
            </div>
        `;
        productsGrid.appendChild(productCard);
    });
}

async function loadProductDetail(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const productDetail = document.getElementById('product-detail');
    productDetail.innerHTML = `
        <img src="${product.image}" alt="${product.name}" class="product-detail-image">
        <div class="product-detail-info">
            <h2>${product.name}</h2>
            <div class="product-detail-price">$${product.price}</div>
            <p class="product-detail-description">${product.description}</p>
            <div class="product-actions">
                <button class="btn-add-cart" onclick="addToCart('${product.id}')">Add to Cart</button>
                <button class="btn-secondary" onclick="showProducts()">Back to Products</button>
            </div>
        </div>
    `;
}

// Cart Functions
function addToCart(productId) {
    if (!currentUser) {
        showNotification('Please login to add items to cart', 'error');
        showLogin();
        return;
    }
    
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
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
    
    updateCartCount();
    showNotification('Product added to cart!');
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartCount();
    loadCart();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCartCount();
            loadCart();
        }
    }
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cart-count').textContent = totalItems;
}

function loadCart() {
    const cartItems = document.getElementById('cart-items');
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p>Your cart is empty</p>';
        document.getElementById('checkout-btn').disabled = true;
        return;
    }
    
    document.getElementById('checkout-btn').disabled = false;
    
    let total = 0;
    cart.forEach(item => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="cart-item-image">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">$${item.price}</div>
            </div>
            <div class="cart-item-controls">
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
                </div>
                <button class="remove-btn" onclick="removeFromCart('${item.id}')">Remove</button>
            </div>
        `;
        cartItems.appendChild(cartItem);
        total += item.price * item.quantity;
    });
    
    document.getElementById('cart-total').textContent = total.toFixed(2);
}

// Checkout Functions
function loadCheckout() {
    const orderItems = document.getElementById('order-items');
    orderItems.innerHTML = '';
    
    let total = 0;
    cart.forEach(item => {
        const orderItem = document.createElement('div');
        orderItem.className = 'order-item-detail';
        orderItem.innerHTML = `
            <span>${item.name} x ${item.quantity}</span>
            <span>$${(item.price * item.quantity).toFixed(2)}</span>
        `;
        orderItems.appendChild(orderItem);
        total += item.price * item.quantity;
    });
    
    document.getElementById('order-total').textContent = total.toFixed(2);
}

async function placeOrder() {
    if (!currentUser || cart.length === 0) return;
    
    try {
        const orderData = {
            userId: currentUser.uid,
            items: cart,
            total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            status: 'pending',
            paymentMethod: 'Cash on Delivery',
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        await db.collection('orders').add(orderData);
        
        // Clear cart
        cart = [];
        updateCartCount();
        
        showNotification('Order placed successfully! You will receive a confirmation soon.');
        showUserDashboard();
    } catch (error) {
        showNotification('Error placing order: ' + error.message, 'error');
    }
}

// User Dashboard Functions
async function loadUserOrders() {
    if (!currentUser) return;
    
    try {
        // First try with the complex query
        let snapshot;
        try {
            snapshot = await db.collection('orders')
                .where('userId', '==', currentUser.uid)
                .orderBy('createdAt', 'desc')
                .get();
        } catch (indexError) {
            // If index error, fall back to simple query and sort in JavaScript
            console.log('Index not found, using fallback query');
            const allOrders = await db.collection('orders')
                .where('userId', '==', currentUser.uid)
                .get();
            
            // Sort by createdAt in JavaScript
            const orders = [];
            allOrders.forEach(doc => {
                orders.push({ id: doc.id, ...doc.data() });
            });
            orders.sort((a, b) => {
                if (a.createdAt && b.createdAt) {
                    return b.createdAt.toDate() - a.createdAt.toDate();
                }
                return 0;
            });
            
            displayUserOrders(orders);
            return;
        }
        
        const orders = [];
        snapshot.forEach(doc => {
            orders.push({ id: doc.id, ...doc.data() });
        });
        
        displayUserOrders(orders);
    } catch (error) {
        console.error('Error loading user orders:', error);
        showNotification('Error loading orders', 'error');
    }
}

function displayUserOrders(orders) {
    const userOrders = document.getElementById('user-orders');
    userOrders.innerHTML = '';
    
    if (orders.length === 0) {
        userOrders.innerHTML = '<p>No orders found</p>';
        return;
    }
    
    orders.forEach(order => {
        const orderElement = document.createElement('div');
        orderElement.className = 'order-item';
        orderElement.innerHTML = `
            <div class="order-header">
                <span class="order-id">Order #${order.id.substring(0, 8)}</span>
                <span class="order-status">${order.status}</span>
            </div>
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item-detail">
                        <span>${item.name} x ${item.quantity}</span>
                        <span>$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                `).join('')}
            </div>
            <div class="order-total">Total: $${order.total.toFixed(2)}</div>
        `;
        userOrders.appendChild(orderElement);
    });
}

// Admin Functions
function showAdminProducts() {
    document.querySelectorAll('.tab-content').forEach(tab => tab.style.display = 'none');
    document.getElementById('admin-products').style.display = 'block';
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    loadAdminProducts();
}

function showAdminOrders() {
    document.querySelectorAll('.tab-content').forEach(tab => tab.style.display = 'none');
    document.getElementById('admin-orders').style.display = 'block';
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    loadAdminOrders();
}

function showAdminCustomers() {
    document.querySelectorAll('.tab-content').forEach(tab => tab.style.display = 'none');
    document.getElementById('admin-customers').style.display = 'block';
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    loadAdminCustomers();
}

async function loadAdminProducts() {
    try {
        const snapshot = await db.collection('products').get();
        const adminProductsList = document.getElementById('admin-products-list');
        adminProductsList.innerHTML = '';
        
        snapshot.forEach(doc => {
            const product = { id: doc.id, ...doc.data() };
            const productCard = document.createElement('div');
            productCard.className = 'admin-product-card';
            productCard.innerHTML = `
                <h4>${product.name}</h4>
                <p><strong>Price:</strong> $${product.price}</p>
                <p><strong>Category:</strong> ${product.category}</p>
                <p><strong>Stock:</strong> ${product.stock}</p>
                <p><strong>Description:</strong> ${product.description}</p>
            `;
            adminProductsList.appendChild(productCard);
        });
    } catch (error) {
        console.error('Error loading admin products:', error);
        showNotification('Error loading products', 'error');
    }
}

async function loadAdminOrders() {
    try {
        let snapshot;
        try {
            snapshot = await db.collection('orders').orderBy('createdAt', 'desc').get();
        } catch (indexError) {
            // Fallback to simple query and sort in JavaScript
            console.log('Index not found for admin orders, using fallback query');
            const allOrders = await db.collection('orders').get();
            const orders = [];
            allOrders.forEach(doc => {
                orders.push({ id: doc.id, ...doc.data() });
            });
            orders.sort((a, b) => {
                if (a.createdAt && b.createdAt) {
                    return b.createdAt.toDate() - a.createdAt.toDate();
                }
                return 0;
            });
            displayAdminOrders(orders);
            return;
        }
        
        const orders = [];
        snapshot.forEach(doc => {
            orders.push({ id: doc.id, ...doc.data() });
        });
        
        displayAdminOrders(orders);
    } catch (error) {
        console.error('Error loading admin orders:', error);
        showNotification('Error loading orders', 'error');
    }
}

function displayAdminOrders(orders) {
    const adminOrdersList = document.getElementById('admin-orders-list');
    adminOrdersList.innerHTML = '';
    
    orders.forEach(order => {
        const orderCard = document.createElement('div');
        orderCard.className = 'admin-order-card';
        orderCard.innerHTML = `
            <h4>Order #${order.id.substring(0, 8)}</h4>
            <p><strong>Customer ID:</strong> ${order.userId}</p>
            <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
            <p><strong>Status:</strong> ${order.status}</p>
            <p><strong>Payment:</strong> ${order.paymentMethod}</p>
            <p><strong>Items:</strong> ${order.items.length} items</p>
        `;
        adminOrdersList.appendChild(orderCard);
    });
}

async function loadAdminCustomers() {
    try {
        const snapshot = await db.collection('users').get();
        const adminCustomersList = document.getElementById('admin-customers-list');
        adminCustomersList.innerHTML = '';
        
        snapshot.forEach(doc => {
            const customer = { id: doc.id, ...doc.data() };
            const customerCard = document.createElement('div');
            customerCard.className = 'admin-customer-card';
            customerCard.innerHTML = `
                <h4>${customer.name}</h4>
                <p><strong>Email:</strong> ${customer.email}</p>
                <p><strong>Phone:</strong> ${customer.phone}</p>
                <p><strong>Address:</strong> ${customer.address}</p>
                <p><strong>Member since:</strong> ${customer.createdAt ? customer.createdAt.toDate().toLocaleDateString() : 'N/A'}</p>
            `;
            adminCustomersList.appendChild(customerCard);
        });
    } catch (error) {
        console.error('Error loading admin customers:', error);
        showNotification('Error loading customers', 'error');
    }
}

async function handleAddProduct(e) {
    e.preventDefault();
    
    const productData = {
        name: document.getElementById('product-name').value,
        description: document.getElementById('product-description').value,
        price: parseFloat(document.getElementById('product-price').value),
        image: document.getElementById('product-image').value,
        category: document.getElementById('product-category').value,
        stock: parseInt(document.getElementById('product-stock').value),
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    
    try {
        await db.collection('products').add(productData);
        showNotification('Product added successfully!');
        document.getElementById('add-product-form').reset();
        showAdminDashboard();
    } catch (error) {
        showNotification('Error adding product: ' + error.message, 'error');
    }
}

// Utility Functions
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.add('show');
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

function loadUserData() {
    if (currentUser) {
        updateCartCount();
        updateWishlistCount();
        loadUserStats();
    }
}

// Pro Max Features

// Search Products
function searchProducts(query) {
    searchQuery = query.toLowerCase();
    filterAndDisplayProducts();
}

// Filter Products by Category
function filterProducts(category) {
    if (category === '') {
        filteredProducts = [...products];
    } else {
        filteredProducts = products.filter(product => product.category === category);
    }
    filterAndDisplayProducts();
}

// Sort Products
function sortProducts(sortBy) {
    let sortedProducts = [...filteredProducts];
    
    switch(sortBy) {
        case 'price-low':
            sortedProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            sortedProducts.sort((a, b) => b.price - a.price);
            break;
        case 'name':
            sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'newest':
        default:
            sortedProducts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            break;
    }
    
    filteredProducts = sortedProducts;
    displayProducts();
}

// Toggle View (Grid/List)
function toggleView(view) {
    currentView = view;
    document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (view === 'grid') {
        document.getElementById('products-grid').style.display = 'grid';
        document.getElementById('products-list').style.display = 'none';
    } else {
        document.getElementById('products-grid').style.display = 'none';
        document.getElementById('products-list').style.display = 'block';
    }
    
    displayProducts();
}

// Filter and Display Products
function filterAndDisplayProducts() {
    if (searchQuery) {
        filteredProducts = products.filter(product => 
            product.name.toLowerCase().includes(searchQuery) ||
            product.description.toLowerCase().includes(searchQuery) ||
            product.category.toLowerCase().includes(searchQuery)
        );
    } else if (filteredProducts.length === 0) {
        filteredProducts = [...products];
    }
    
    displayProducts();
}

// Wishlist Functions
function addToWishlist(productId) {
    if (!currentUser) {
        showNotification('Please login to add items to wishlist', 'error');
        showLogin();
        return;
    }
    
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = wishlist.find(item => item.id === productId);
    if (!existingItem) {
        wishlist.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            category: product.category
        });
        saveWishlistToStorage();
        updateWishlistCount();
        showNotification('Added to wishlist!', 'success');
    } else {
        showNotification('Already in wishlist!', 'info');
    }
}

function removeFromWishlist(productId) {
    wishlist = wishlist.filter(item => item.id !== productId);
    saveWishlistToStorage();
    updateWishlistCount();
    loadWishlist();
}

function loadWishlistFromStorage() {
    const saved = localStorage.getItem('wishlist');
    if (saved) {
        wishlist = JSON.parse(saved);
        updateWishlistCount();
    }
}

function saveWishlistToStorage() {
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
}

function updateWishlistCount() {
    document.getElementById('wishlist-count').textContent = wishlist.length;
}

function showWishlist() {
    showPage('wishlist-page');
    loadWishlist();
}

function loadWishlist() {
    const wishlistItems = document.getElementById('wishlist-items');
    wishlistItems.innerHTML = '';
    
    if (wishlist.length === 0) {
        wishlistItems.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-heart" style="font-size: 4rem; color: var(--gray-400); margin-bottom: 1rem;"></i>
                <h3>Your wishlist is empty</h3>
                <p>Add some products to your wishlist to see them here</p>
                <button class="btn-primary" onclick="showProducts()">Browse Products</button>
            </div>
        `;
        return;
    }
    
    wishlist.forEach(item => {
        const wishlistItem = document.createElement('div');
        wishlistItem.className = 'wishlist-item';
        wishlistItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="wishlist-item-image">
            <div class="wishlist-item-info">
                <h3>${item.name}</h3>
                <p class="wishlist-item-category">${item.category}</p>
                <div class="wishlist-item-price">$${item.price}</div>
            </div>
            <div class="wishlist-item-actions">
                <button class="btn-primary" onclick="addToCart('${item.id}')">Add to Cart</button>
                <button class="btn-secondary" onclick="removeFromWishlist('${item.id}')">Remove</button>
            </div>
        `;
        wishlistItems.appendChild(wishlistItem);
    });
}

// Enhanced Product Display
function displayProducts() {
    const productsToShow = filteredProducts.length > 0 ? filteredProducts : products;
    
    if (currentView === 'grid') {
        displayProductsGrid(productsToShow);
    } else {
        displayProductsList(productsToShow);
    }
}

function displayProductsGrid(productsToShow) {
    const productsGrid = document.getElementById('products-grid');
    productsGrid.innerHTML = '';
    
    productsToShow.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <div class="product-overlay">
                    <button class="btn-overlay" onclick="addToWishlist('${product.id}')">
                        <i class="fas fa-heart"></i>
                    </button>
                    <button class="btn-overlay" onclick="showProductDetail('${product.id}')">
                        <i class="fas fa-eye"></i>
                    </button>
                </div>
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-category">${product.category}</div>
                <div class="product-price">$${product.price}</div>
                <div class="product-actions">
                    <button class="btn-add-cart" onclick="addToCart('${product.id}')">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                    <button class="btn-secondary" onclick="showProductDetail('${product.id}')">
                        <i class="fas fa-info-circle"></i> Details
                    </button>
                </div>
            </div>
        `;
        productsGrid.appendChild(productCard);
    });
}

function displayProductsList(productsToShow) {
    const productsList = document.getElementById('products-list');
    productsList.innerHTML = '';
    
    productsToShow.forEach(product => {
        const productItem = document.createElement('div');
        productItem.className = 'product-list-item';
        productItem.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-list-image">
            <div class="product-list-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="product-list-category">${product.category}</div>
            </div>
            <div class="product-list-price">$${product.price}</div>
            <div class="product-list-actions">
                <button class="btn-primary" onclick="addToCart('${product.id}')">
                    <i class="fas fa-cart-plus"></i> Add to Cart
                </button>
                <button class="btn-secondary" onclick="addToWishlist('${product.id}')">
                    <i class="fas fa-heart"></i> Wishlist
                </button>
                <button class="btn-secondary" onclick="showProductDetail('${product.id}')">
                    <i class="fas fa-eye"></i> View
                </button>
            </div>
        `;
        productsList.appendChild(productItem);
    });
}

// User Stats
async function loadUserStats() {
    if (!currentUser) return;
    
    try {
        // Load orders for stats
        const ordersSnapshot = await db.collection('orders')
            .where('userId', '==', currentUser.uid)
            .get();
        
        let totalOrders = 0;
        let totalSpent = 0;
        
        ordersSnapshot.forEach(doc => {
            const order = doc.data();
            totalOrders++;
            totalSpent += order.total || 0;
        });
        
        // Update stats
        document.getElementById('total-orders').textContent = totalOrders;
        document.getElementById('total-spent').textContent = `$${totalSpent.toFixed(2)}`;
        document.getElementById('wishlist-total').textContent = wishlist.length;
        
    } catch (error) {
        console.error('Error loading user stats:', error);
    }
}

// User Profile
function showUserProfile() {
    document.querySelectorAll('.tab-content').forEach(tab => tab.style.display = 'none');
    document.getElementById('user-profile').style.display = 'block';
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    loadUserProfile();
}

function loadUserProfile() {
    if (!currentUser) return;
    
    const userProfile = document.getElementById('user-profile');
    userProfile.innerHTML = `
        <div class="profile-container">
            <div class="profile-header">
                <div class="profile-avatar">
                    <i class="fas fa-user"></i>
                </div>
                <div class="profile-info">
                    <h3>${currentUser.displayName || 'User'}</h3>
                    <p>${currentUser.email}</p>
                </div>
            </div>
            <div class="profile-details">
                <h4>Account Information</h4>
                <div class="profile-field">
                    <label>Email:</label>
                    <span>${currentUser.email}</span>
                </div>
                <div class="profile-field">
                    <label>Member Since:</label>
                    <span>${new Date(currentUser.metadata.creationTime).toLocaleDateString()}</span>
                </div>
                <div class="profile-field">
                    <label>Last Sign In:</label>
                    <span>${new Date(currentUser.metadata.lastSignInTime).toLocaleDateString()}</span>
                </div>
            </div>
        </div>
    `;
}
