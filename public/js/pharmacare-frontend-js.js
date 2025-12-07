// public/js/app.js - Frontend JavaScript with API calls

let currentUser = null;
let products = [];
let cart = [];

// API Base URL
const API_URL = '';

// Initialize app
document.addEventListener('DOMContentLoaded', async () => {
    await checkAuthStatus();
    setupEventListeners();
});

// Check if user is logged in
async function checkAuthStatus() {
    try {
        const response = await fetch('/users/current');
        if (response.ok) {
            const data = await response.json();
            currentUser = data.user;
            await loadProducts();
            updateUserInfo();
            
            if (currentUser.role === 'admin') {
                document.getElementById('adminPanel').classList.remove('hidden');
                await loadAdminProducts();
                await loadAdminUsers();
            }
            document.getElementById('shopSection').classList.remove('hidden');
            document.getElementById('loginSection').classList.add('hidden');
        } else {
            showLogin();
        }
    } catch (error) {
        showLogin();
    }
}

// Setup event listeners
function setupEventListeners() {
    // Card number formatting
    const cardNumberInput = document.getElementById('cardNumber');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\s/g, '');
            let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = formattedValue;
        });
    }

    // Expiry date formatting
    const expiryInput = document.getElementById('cardExpiry');
    if (expiryInput) {
        expiryInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.slice(0, 2) + '/' + value.slice(2, 4);
            }
            e.target.value = value;
        });
    }

    // CVV formatting
    const cvvInput = document.getElementById('cardCVV');
    if (cvvInput) {
        cvvInput.addEventListener('input', function(e) {
            e.target.value = e.target.value.replace(/\D/g, '');
        });
    }
}

// Show/Hide sections
function showLogin() {
    document.getElementById('loginSection').classList.remove('hidden');
    document.getElementById('registerSection').classList.add('hidden');
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('shopSection').classList.add('hidden');
    document.getElementById('cartSection').classList.add('hidden');
    document.getElementById('paymentSection').classList.add('hidden');
}

function showRegister() {
    document.getElementById('registerSection').classList.remove('hidden');
    document.getElementById('loginSection').classList.add('hidden');
}

function backToShop() {
    document.getElementById('shopSection').classList.remove('hidden');
    if (currentUser && currentUser.role === 'admin') {
        document.getElementById('adminPanel').classList.remove('hidden');
    }
    document.getElementById('cartSection').classList.add('hidden');
    document.getElementById('paymentSection').classList.add('hidden');
}

function backToCart() {
    document.getElementById('cartSection').classList.remove('hidden');
    document.getElementById('paymentSection').classList.add('hidden');
    loadCart();
}

// Authentication functions
async function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    if (!username || !password) {
        alert('Please enter username and password');
        return;
    }

    try {
        const response = await fetch('/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Server response:', errorText);
            alert('Login failed. Please check console for details.');
            return;
        }

        const data = await response.json();

        if (data.success) {
            currentUser = data.user;
            document.getElementById('loginSection').classList.add('hidden');
            updateUserInfo();
            
            if (currentUser.role === 'admin') {
                document.getElementById('adminPanel').classList.remove('hidden');
                await loadAdminProducts();
                await loadAdminUsers();
            }
            
            document.getElementById('shopSection').classList.remove('hidden');
            await loadProducts();
            await loadCart();
        } else {
            alert('Invalid credentials!');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Login failed. Make sure the server is running on http://localhost:3000');
    }
}

async function register() {
    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;

    if (!username || !email || !password) {
        alert('Please fill all fields!');
        return;
    }

    try {
        const response = await fetch('/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();

        if (data.success) {
            alert('Account created successfully! Please login.');
            document.getElementById('regUsername').value = '';
            document.getElementById('regEmail').value = '';
            document.getElementById('regPassword').value = '';
            showLogin();
        } else {
            alert(data.message);
        }
    } catch (error) {
        alert('Registration failed: ' + error.message);
    }
}

async function logout() {
    try {
        await fetch('/auth/logout', { method: 'POST' });
        currentUser = null;
        cart = [];
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
        showLogin();
        updateUserInfo();
    } catch (error) {
        alert('Logout failed: ' + error.message);
    }
}

// Update user info in header
function updateUserInfo() {
    const userInfo = document.getElementById('userInfo');
    if (currentUser) {
        userInfo.innerHTML = `
            <div class="role-badges">
                <span class="role-badge role-${currentUser.role}">${currentUser.role.toUpperCase()}</span>
            </div>
            <span>Welcome, ${currentUser.username}!</span>
            <button class="btn btn-secondary" onclick="showCart()">
                🛒 Cart <span class="cart-badge">${cart.length}</span>
            </button>
            <button class="btn btn-danger" onclick="logout()">Logout</button>
        `;
    } else {
        userInfo.innerHTML = '<button class="btn btn-primary" onclick="showLogin()">Login</button>';
    }
}

// Product functions
async function loadProducts() {
    try {
        const response = await fetch('/products');
        const data = await response.json();
        products = data.products;
        renderProducts();
    } catch (error) {
        console.error('Failed to load products:', error);
    }
}

function renderProducts() {
    const grid = document.getElementById('productsGrid');
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const category = document.getElementById('categoryFilter').value;

    const filtered = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm) || 
                             p.description.toLowerCase().includes(searchTerm);
        const matchesCategory = !category || p.category === category;
        return matchesSearch && matchesCategory;
    });

    grid.innerHTML = filtered.map(product => `
        <div class="product-card">
            <div class="product-image">
                ${product.image ? `<img src="${product.image}" alt="${product.name}" onerror="this.parentElement.innerHTML='<div class=\\'product-image-placeholder\\'>💊</div>'">` : '<div class="product-image-placeholder">💊</div>'}
            </div>
            <div class="product-name">${product.name}</div>
            <div class="product-description">${product.description}</div>
            <div class="product-price">$${product.price.toFixed(2)}</div>
            <div class="product-stock">Stock: ${product.stock}</div>
            <button class="btn btn-primary" onclick="addToCart(${product.id})" 
                    ${product.stock === 0 ? 'disabled' : ''} style="width: 100%;">
                ${product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
        </div>
    `).join('');
}

function filterProducts() {
    renderProducts();
}

// Cart functions
async function addToCart(productId) {
    try {
        const response = await fetch('/cart/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId })
        });

        const data = await response.json();

        if (data.success) {
            await loadCart();
            updateUserInfo();
        } else {
            alert(data.message);
        }
    } catch (error) {
        alert('Failed to add to cart: ' + error.message);
    }
}

async function loadCart() {
    try {
        const response = await fetch('/cart');
        const data = await response.json();
        cart = data.cart;
        updateUserInfo();
    } catch (error) {
        console.error('Failed to load cart:', error);
    }
}

async function showCart() {
    document.getElementById('cartSection').classList.remove('hidden');
    document.getElementById('shopSection').classList.add('hidden');
    document.getElementById('adminPanel').classList.add('hidden');
    document.getElementById('paymentSection').classList.add('hidden');
    await renderCart();
}

async function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const totalAmount = document.getElementById('totalAmount');

    try {
        const response = await fetch('/cart');
        const data = await response.json();
        cart = data.cart;

        if (cart.length === 0) {
            cartItems.innerHTML = '<div class="empty-cart"><h3>Your cart is empty</h3><p>Add some medicines to get started!</p></div>';
            cartTotal.classList.add('hidden');
            return;
        }

        cartItems.innerHTML = cart.map(item => {
            const itemTotal = item.price * item.quantity;
            return `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <div class="product-name">${item.name}</div>
                        <div class="product-price">$${item.price.toFixed(2)} each</div>
                    </div>
                    <div class="cart-item-controls">
                        <div class="quantity-control">
                            <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                            <span>${item.quantity}</span>
                            <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                        </div>
                        <div style="min-width: 80px; text-align: right; font-weight: bold;">
                            $${itemTotal.toFixed(2)}
                        </div>
                        <button class="btn btn-danger" onclick="removeFromCart(${item.id})">Remove</button>
                    </div>
                </div>
            `;
        }).join('');

        totalAmount.textContent = data.total.toFixed(2);
        cartTotal.classList.remove('hidden');
    } catch (error) {
        console.error('Failed to render cart:', error);
    }
}

async function updateQuantity(productId, change) {
    try {
        const response = await fetch('/cart/update', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId, change })
        });

        const data = await response.json();

        if (data.success) {
            await renderCart();
        } else {
            alert(data.message);
        }
    } catch (error) {
        alert('Failed to update quantity: ' + error.message);
    }
}

async function removeFromCart(productId) {
    try {
        const response = await fetch('/cart/remove', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ productId })
        });

        const data = await response.json();

        if (data.success) {
            await renderCart();
            updateUserInfo();
        }
    } catch (error) {
        alert('Failed to remove item: ' + error.message);
    }
}

async function proceedToPayment() {
    try {
        const response = await fetch('/cart');
        const data = await response.json();
        
        if (data.cart.length === 0) return;
        
        document.getElementById('paymentSection').classList.remove('hidden');
        document.getElementById('cartSection').classList.add('hidden');
        
        const orderSummary = document.getElementById('orderSummary');
        
        orderSummary.innerHTML = data.cart.map(item => `
            <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span>${item.name} x${item.quantity}</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('');
        
        document.getElementById('paymentTotal').textContent = data.total.toFixed(2);
    } catch (error) {
        alert('Failed to proceed to payment: ' + error.message);
    }
}

async function processPayment() {
    const cardName = document.getElementById('cardName').value.trim();
    const cardNumber = document.getElementById('cardNumber').value.trim();
    const cardExpiry = document.getElementById('cardExpiry').value.trim();
    const cardCVV = document.getElementById('cardCVV').value.trim();

    if (!cardName || !cardNumber || !cardExpiry || !cardCVV) {
        alert('Please fill all payment fields!');
        return;
    }

    if (cardNumber.replace(/\s/g, '').length < 13) {
        alert('Invalid card number!');
        return;
    }

    if (cardCVV.length !== 3) {
        alert('Invalid CVV!');
        return;
    }

    const btn = event.target;
    btn.disabled = true;
    btn.textContent = 'Processing...';

    setTimeout(async () => {
        try {
            const response = await fetch('/cart/checkout', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            const data = await response.json();

            if (data.success) {
                alert(`Payment Successful! ✅\n\nAmount Charged: $${data.total.toFixed(2)}\nCard: **** **** **** ${cardNumber.slice(-4)}\n\nYour order will be delivered soon!\nThank you for shopping with PharmaCare!`);
                
                // Clear form
                document.getElementById('cardName').value = '';
                document.getElementById('cardNumber').value = '';
                document.getElementById('cardExpiry').value = '';
                document.getElementById('cardCVV').value = '';
                
                await loadProducts();
                await loadCart();
                updateUserInfo();
                
                if (currentUser.role === 'admin') {
                    await loadAdminProducts();
                }
                
                backToShop();
            } else {
                alert(data.message);
            }

            btn.disabled = false;
            btn.textContent = '💳 Pay Now';
        } catch (error) {
            alert('Payment failed: ' + error.message);
            btn.disabled = false;
            btn.textContent = '💳 Pay Now';
        }
    }, 2000);
}

// Admin functions
async function loadAdminProducts() {
    try {
        const response = await fetch('/products');
        const data = await response.json();
        renderAdminProducts(data.products);
    } catch (error) {
        console.error('Failed to load admin products:', error);
    }
}

function renderAdminProducts(productList) {
    const tbody = document.getElementById('adminProductList');
    tbody.innerHTML = productList.map(p => `
        <tr>
            <td>${p.name}</td>
            <td>$${p.price.toFixed(2)}</td>
            <td>${p.stock}</td>
            <td>${p.category}</td>
            <td>
                <button class="btn btn-danger" onclick="deleteProduct(${p.id})" style="padding: 5px 10px;">
                    Delete
                </button>
            </td>
        </tr>
    `).join('');
}

async function addProduct() {
    const name = document.getElementById('productName').value;
    const description = document.getElementById('productDesc').value;
    const price = parseFloat(document.getElementById('productPrice').value);
    const stock = parseInt(document.getElementById('productStock').value);
    const category = document.getElementById('productCategory').value;

    if (!name || !description || !price || !stock) {
        alert('Please fill all fields!');
        return;
    }

    try {
        const response = await fetch('/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, description, price, stock, category })
        });

        const data = await response.json();

        if (data.success) {
            document.getElementById('productName').value = '';
            document.getElementById('productDesc').value = '';
            document.getElementById('productPrice').value = '';
            document.getElementById('productStock').value = '';
            
            await loadAdminProducts();
            await loadProducts();
            alert('Product added successfully!');
        } else {
            alert(data.message);
        }
    } catch (error) {
        alert('Failed to add product: ' + error.message);
    }
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        const response = await fetch(`/products/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (data.success) {
            await loadAdminProducts();
            await loadProducts();
            await loadCart();
            updateUserInfo();
        } else {
            alert(data.message);
        }
    } catch (error) {
        alert('Failed to delete product: ' + error.message);
    }
}

function showAdminProducts() {
    document.getElementById('adminProductSection').classList.remove('hidden');
    document.getElementById('adminUserSection').classList.add('hidden');
}

function showAdminUsers() {
    document.getElementById('adminUserSection').classList.remove('hidden');
    document.getElementById('adminProductSection').classList.add('hidden');
    loadAdminUsers();
}

async function loadAdminUsers() {
    try {
        const response = await fetch('/users');
        const data = await response.json();
        renderAdminUsers(data.users);
    } catch (error) {
        console.error('Failed to load users:', error);
    }
}

function renderAdminUsers(userList) {
    const tbody = document.getElementById('adminUserList');
    tbody.innerHTML = userList.map(user => `
        <tr>
            <td>${user.username}</td>
            <td>${user.email}</td>
            <td><span class="role-badge role-${user.role}">${user.role.toUpperCase()}</span></td>
            <td>${new Date(user.regDate).toLocaleDateString()}</td>
        </tr>
    `).join('');
}