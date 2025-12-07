// controllers/productController.js
const Product = require('../models/Product');

class ProductController {
    // Get all products
    getAll(req, res) {
        const products = Product.getAll();
        res.json({ success: true, products });
    }

    // Search products
    search(req, res) {
        const { query, category } = req.query;
        const products = Product.search(query, category);
        res.json({ success: true, products });
    }

    // Get single product
    getById(req, res) {
        const product = Product.findById(req.params.id);
        if (product) {
            res.json({ success: true, product });
        } else {
            res.status(404).json({ success: false, message: 'Product not found' });
        }
    }

    // Create product (admin only)
    create(req, res) {
        try {
            const product = Product.create(req.body);
            res.json({ success: true, product });
        } catch (error) {
            res.status(400).json({ success: false, message: error.message });
        }
    }

    // Delete product (admin only)
    delete(req, res) {
        const success = Product.delete(req.params.id);
        if (success) {
            res.json({ success: true, message: 'Product deleted' });
        } else {
            res.status(404).json({ success: false, message: 'Product not found' });
        }
    }
}

module.exports = new ProductController();
