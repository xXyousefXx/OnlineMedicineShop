// controllers/cartController.js
const Cart = require('../models/Cart');

class CartController {
    // Get cart
    getCart(req, res) {
        const cart = Cart.getCart(req.sessionID);
        const total = Cart.getTotal(req.sessionID);
        res.json({ success: true, cart, total });
    }

    // Add item to cart
    addItem(req, res) {
        const { productId } = req.body;
        const result = Cart.addItem(req.sessionID, parseInt(productId));
        
        if (result.success) {
            const total = Cart.getTotal(req.sessionID);
            res.json({ success: true, cart: result.cart, total });
        } else {
            res.status(400).json(result);
        }
    }

    // Update quantity
    updateQuantity(req, res) {
        const { productId, change } = req.body;
        const result = Cart.updateQuantity(req.sessionID, parseInt(productId), parseInt(change));
        
        if (result.success) {
            const total = Cart.getTotal(req.sessionID);
            res.json({ success: true, cart: result.cart, total });
        } else {
            res.status(400).json(result);
        }
    }

    // Remove item
    removeItem(req, res) {
        const { productId } = req.body;
        const result = Cart.removeItem(req.sessionID, parseInt(productId));
        
        if (result.success) {
            const total = Cart.getTotal(req.sessionID);
            res.json({ success: true, cart: result.cart, total });
        } else {
            res.status(400).json(result);
        }
    }

    // Checkout
    checkout(req, res) {
        const result = Cart.checkout(req.sessionID);
        
        if (result.success) {
            res.json({ 
                success: true, 
                message: 'Order placed successfully', 
                total: result.total 
            });
        } else {
            res.status(400).json(result);
        }
    }

    // Clear cart
    clear(req, res) {
        const result = Cart.clear(req.sessionID);
        res.json(result);
    }
}

module.exports = new CartController();
