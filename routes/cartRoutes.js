// routes/cartRoutes.js
const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const authController = require('../controllers/authController');

// All cart routes require authentication
router.use(authController.isAuthenticated.bind(authController));

// GET /cart - Get cart
router.get('/', cartController.getCart.bind(cartController));

// POST /cart/add - Add item to cart
router.post('/add', cartController.addItem.bind(cartController));

// PUT /cart/update - Update quantity
router.put('/update', cartController.updateQuantity.bind(cartController));

// DELETE /cart/remove - Remove item
router.delete('/remove', cartController.removeItem.bind(cartController));

// POST /cart/checkout - Checkout
router.post('/checkout', cartController.checkout.bind(cartController));

// DELETE /cart/clear - Clear cart
router.delete('/clear', cartController.clear.bind(cartController));

module.exports = router;
