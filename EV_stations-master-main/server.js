const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(__dirname));

// Redirect root to login
app.get('/', (req, res) => {
    res.redirect('/login.html');
});

// Users data file path
const usersFilePath = path.join(__dirname, 'users.json');

// Initialize users file if it doesn't exist
function initializeUsersFile() {
    if (!fs.existsSync(usersFilePath)) {
        fs.writeFileSync(usersFilePath, JSON.stringify([], null, 2));
    }
}

// Get all users
function getUsers() {
    try {
        const data = fs.readFileSync(usersFilePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error reading users file:', error);
        return [];
    }
}

// Save users to file
function saveUsers(users) {
    try {
        fs.writeFileSync(usersFilePath, JSON.stringify(users, null, 2));
        return true;
    } catch (error) {
        console.error('Error saving users file:', error);
        return false;
    }
}

// Register endpoint
app.post('/api/register', (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Validation
        if (!username || !email || !password) {
            return res.json({
                success: false,
                message: 'All fields are required'
            });
        }

        if (password.length < 6) {
            return res.json({
                success: false,
                message: 'Password must be at least 6 characters'
            });
        }

        // Check if user already exists
        const users = getUsers();
        const userExists = users.some(user => user.username === username || user.email === email);

        if (userExists) {
            return res.json({
                success: false,
                message: 'Username or email already exists'
            });
        }

        // Create new user
        const newUser = {
            id: Date.now(),
            username,
            email,
            password, // In production, use bcrypt or similar for hashing
            registeredAt: new Date().toISOString(),
            lastLogin: null
        };

        users.push(newUser);

        // Save to file
        if (saveUsers(users)) {
            console.log(`New user registered: ${username}`);
            res.json({
                success: true,
                message: 'Registration successful'
            });
        } else {
            res.json({
                success: false,
                message: 'Error saving user data'
            });
        }
    } catch (error) {
        console.error('Registration error:', error);
        res.json({
            success: false,
            message: 'Server error during registration'
        });
    }
});

// Login endpoint
app.post('/api/login', (req, res) => {
    try {
        const { username, password } = req.body;

        // Validation
        if (!username || !password) {
            return res.json({
                success: false,
                message: 'Username and password are required'
            });
        }

        // Find user
        const users = getUsers();
        const user = users.find(u => u.username === username && u.password === password);

        if (!user) {
            return res.json({
                success: false,
                message: 'Invalid username or password'
            });
        }

        // Update last login
        user.lastLogin = new Date().toISOString();
        saveUsers(users);

        console.log(`User logged in: ${username}`);

        // Return user data (without password)
        const { password: _, ...userWithoutPassword } = user;
        res.json({
            success: true,
            message: 'Login successful',
            user: userWithoutPassword
        });
    } catch (error) {
        console.error('Login error:', error);
        res.json({
            success: false,
            message: 'Server error during login'
        });
    }
});

// Get user details endpoint
app.get('/api/user/:username', (req, res) => {
    try {
        const { username } = req.params;
        const users = getUsers();
        const user = users.find(u => u.username === username);

        if (!user) {
            return res.json({
                success: false,
                message: 'User not found'
            });
        }

        const { password: _, ...userWithoutPassword } = user;
        res.json({
            success: true,
            user: userWithoutPassword
        });
    } catch (error) {
        console.error('Error fetching user:', error);
        res.json({
            success: false,
            message: 'Server error'
        });
    }
});

// Get all users (for admin purposes - in production, protect this endpoint)
app.get('/api/users', (req, res) => {
    try {
        const users = getUsers();
        // Remove passwords from response
        const usersWithoutPasswords = users.map(u => {
            const { password: _, ...userWithoutPassword } = u;
            return userWithoutPassword;
        });
        res.json({
            success: true,
            users: usersWithoutPasswords
        });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.json({
            success: false,
            message: 'Server error'
        });
    }
});

// Start server
initializeUsersFile();
app.listen(PORT, () => {
    console.log(`EV Charging Station Server running on http://localhost:${PORT}`);
    console.log(`Login page: http://localhost:${PORT}/login.html`);
    console.log(`Register page: http://localhost:${PORT}/register.html`);
    console.log(`Home page: http://localhost:${PORT}/index.html`);
    console.log(`Users data stored in: ${usersFilePath}`);
});
