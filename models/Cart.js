// models/Cart.js
const Product = require('./Product');

class Cart {
    constructor() {
        // Store carts by session ID
        this.carts = {};
    }

    // Get cart for session
    getCart(sessionId) {
        if (!this.carts[sessionId]) {
            this.carts[sessionId] = [];
        }
        return this.carts[sessionId];
    }

    // Add item to cart
    addItem(sessionId, productId) {
        const cart = this.getCart(sessionId);
        const product = Product.findById(productId);
        
        if (!product) {
            return { success: false, message: 'Product not found' };
        }

        const existingItem = cart.find(item => item.id === productId);
        
        if (existingItem) {
            if (existingItem.quantity < product.stock) {
                existingItem.quantity++;
                return { success: true, cart };
            } else {
                return { success: false, message: 'Maximum stock reached' };
            }
        } else {
            cart.push({ ...product, quantity: 1 });
            return { success: true, cart };
        }
    }

    // Update item quantity
    updateQuantity(sessionId, productId, change) {
        const cart = this.getCart(sessionId);
        const item = cart.find(i => i.id === productId);
        const product = Product.findById(productId);

        if (!item) {
            return { success: false, message: 'Item not in cart' };
        }

        const newQuantity = item.quantity + change;

        if (newQuantity <= 0) {
            return this.removeItem(sessionId, productId);
        }

        if (newQuantity <= product.stock) {
            item.quantity = newQuantity;
            return { success: true, cart };
        }

        return { success: false, message: 'Exceeds available stock' };
    }

    // Remove item from cart
    removeItem(sessionId, productId) {
        const cart = this.getCart(sessionId);
        const index = cart.findIndex(item => item.id === productId);
        
        if (index !== -1) {
            cart.splice(index, 1);
            this.carts[sessionId] = cart;
            return { success: true, cart };
        }

        return { success: false, message: 'Item not found' };
    }

    // Calculate total
    getTotal(sessionId) {
        const cart = this.getCart(sessionId);
        return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    // Clear cart
    clear(sessionId) {
        this.carts[sessionId] = [];
        return { success: true };
    }

    // Process checkout
    checkout(sessionId) {
        const cart = this.getCart(sessionId);
        
        if (cart.length === 0) {
            return { success: false, message: 'Cart is empty' };
        }

        // Update stock for each item
        cart.forEach(item => {
            Product.updateStock(item.id, item.quantity);
        });

        const total = this.getTotal(sessionId);
        this.clear(sessionId);

        return { success: true, total };
    }
}

module.exports = new Cart();
