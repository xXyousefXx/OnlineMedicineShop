// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// POST /auth/login
router.post('/login', authController.login.bind(authController));

// POST /auth/register
router.post('/register', authController.register.bind(authController));

// POST /auth/logout
router.post('/logout', authController.logout.bind(authController));

module.exports = router;
