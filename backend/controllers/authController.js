const authService = require('../services/authService');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function register(req, res) {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email, and password are required',
            });
        }

        if (!EMAIL_REGEX.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address',
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long',
            });
        }

        const result = await authService.register({ name, email, password });
        return res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: result,
        });
    } catch (err) {
        const status = err.statusCode || 500;
        return res.status(status).json({
            success: false,
            message: err.message || 'Registration failed',
        });
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Email and password are required',
            });
        }

        const result = await authService.login({ email, password });
        return res.status(200).json({
            success: true,
            message: 'Login successful',
            data: result,
        });
    } catch (err) {
        const status = err.statusCode || 500;
        return res.status(status).json({
            success: false,
            message: err.message || 'Login failed',
        });
    }
}

async function getMe(req, res) {
    try {
        const user = await authService.getProfile(req.user.id);
        return res.status(200).json({
            success: true,
            data: { user },
        });
    } catch (err) {
        const status = err.statusCode || 500;
        return res.status(status).json({
            success: false,
            message: err.message || 'Failed to fetch user profile',
        });
    }
}

function logout(req, res) {
    return res.status(200).json({
        success: true,
        message: 'Logged out successfully',
    });
}

module.exports = { register, login, getMe, logout };
