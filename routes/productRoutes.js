// routes/productRoutes.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const authController = require('../controllers/authController');

// GET /products - Get all products
router.get('/', productController.getAll.bind(productController));

// GET /products/search - Search products
router.get('/search', productController.search.bind(productController));

// GET /products/:id - Get single product
router.get('/:id', productController.getById.bind(productController));

// POST /products - Create product (admin only)
router.post('/', 
    authController.isAuthenticated.bind(authController),
    authController.isAdmin.bind(authController),
    productController.create.bind(productController)
);

// DELETE /products/:id - Delete product (admin only)
router.delete('/:id',
    authController.isAuthenticated.bind(authController),
    authController.isAdmin.bind(authController),
    productController.delete.bind(productController)
);

module.exports = router;
