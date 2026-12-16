const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const { generateToken } = require('../utils/jwt');

function createHttpError(message, statusCode) {
    const err = new Error(message);
    err.statusCode = statusCode;
    return err;
}

/**
 * Register a new user and return user details with JWT.
 */
async function register({ name, email, password }) {
    try {
        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await userModel.findByEmail(normalizedEmail);
        if (existingUser) {
            throw createHttpError('Email is already registered', 409);
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await userModel.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
        });

        const token = generateToken({ id: user.id, email: user.email });
        return { user, token };
    } catch (err) {
        throw err;
    }
}

/**
 * Authenticate user credentials and return user details with JWT.
 */
async function login({ email, password }) {
    try {
        const normalizedEmail = email.trim().toLowerCase();
        const userWithPassword = await userModel.findByEmail(normalizedEmail);
        if (!userWithPassword) {
            throw createHttpError('Invalid email or password', 401);
        }

        const isMatch = await bcrypt.compare(password, userWithPassword.password);
        if (!isMatch) {
            throw createHttpError('Invalid email or password', 401);
        }

        const { password: _, ...user } = userWithPassword;
        const token = generateToken({ id: user.id, email: user.email });
        return { user, token };
    } catch (err) {
        throw err;
    }
}

/**
 * Get the current authenticated user's profile.
 */
async function getProfile(userId) {
    try {
        const user = await userModel.findById(userId);
        if (!user) {
            throw createHttpError('User not found', 404);
        }
        return user;
    } catch (err) {
        throw err;
    }
}

module.exports = { register, login, getProfile };
