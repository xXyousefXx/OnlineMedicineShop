// controllers/authController.js
const User = require('../models/User');

class AuthController {
    // Show login page
    showLogin(req, res) {
        res.render('login');
    }

    // Show register page
    showRegister(req, res) {
        res.render('register');
    }

    // Handle login
    login(req, res) {
        const { username, password } = req.body;
        const result = User.authenticate(username, password);

        if (result.success) {
            req.session.user = result.user;
            res.json({ success: true, user: result.user });
        } else {
            res.status(401).json({ success: false, message: result.message });
        }
    }

    // Handle registration
    register(req, res) {
        const { username, password, email } = req.body;
        const result = User.create(username, password, email);

        if (result.success) {
            res.json({ success: true, message: result.message });
        } else {
            res.status(400).json({ success: false, message: result.message });
        }
    }

    // Handle logout
    logout(req, res) {
        req.session.destroy();
        res.json({ success: true, message: 'Logged out successfully' });
    }

    // Check if user is authenticated
    isAuthenticated(req, res, next) {
        if (req.session.user) {
            next();
        } else {
            res.status(401).json({ success: false, message: 'Not authenticated' });
        }
    }

    // Check if user is admin
    isAdmin(req, res, next) {
        if (req.session.user && req.session.user.role === 'admin') {
            next();
        } else {
            res.status(403).json({ success: false, message: 'Admin access required' });
        }
    }
}

module.exports = new AuthController();
