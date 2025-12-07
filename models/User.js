// models/User.js
class User {
    constructor() {
        // In-memory database (replace with real database in production)
        this.users = {
            'admin': {
                password: 'admin123',
                role: 'admin',
                email: 'admin@pharmacare.com',
                regDate: new Date('2024-01-01')
            },
            'user': {
                password: 'user123',
                role: 'user',
                email: 'user@example.com',
                regDate: new Date('2024-06-15')
            }
        };
    }

    // Find user by username
    findByUsername(username) {
        return this.users[username] || null;
    }

    // Get all users
    getAllUsers() {
        return Object.keys(this.users).map(username => ({
            username,
            ...this.users[username]
        }));
    }

    // Create new user
    create(username, password, email) {
        if (this.users[username]) {
            return { success: false, message: 'Username already exists' };
        }

        this.users[username] = {
            password,
            role: 'user',
            email,
            regDate: new Date()
        };

        return { success: true, message: 'User created successfully' };
    }

    // Authenticate user
    authenticate(username, password) {
        const user = this.findByUsername(username);
        if (user && user.password === password) {
            return { success: true, user: { username, role: user.role, email: user.email } };
        }
        return { success: false, message: 'Invalid credentials' };
    }
}

module.exports = new User();
