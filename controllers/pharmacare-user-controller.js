// controllers/userController.js
const User = require('../models/User');

class UserController {
    // Get all users (admin only)
    getAll(req, res) {
        const users = User.getAllUsers();
        res.json({ success: true, users });
    }

    // Get current user
    getCurrent(req, res) {
        if (req.session.user) {
            res.json({ success: true, user: req.session.user });
        } else {
            res.status(401).json({ success: false, message: 'Not logged in' });
        }
    }
}

module.exports = new UserController();
