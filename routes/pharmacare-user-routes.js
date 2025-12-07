// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authController = require('../controllers/authController');

// GET /users/current - Get current user
router.get('/current', 
    authController.isAuthenticated.bind(authController),
    userController.getCurrent.bind(userController)
);

// GET /users - Get all users (admin only)
router.get('/', 
    authController.isAuthenticated.bind(authController),
    authController.isAdmin.bind(authController),
    userController.getAll.bind(userController)
);

module.exports = router;
