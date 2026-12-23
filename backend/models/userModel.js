const pool = require('../config/db');

/**
 * Find a user by email (includes password hash for login verification).
 * @param {string} email
 */
async function findByEmail(email) {
    try {
        const [rows] = await pool.query(
            'SELECT id, name, email, password_hash AS password, created_at FROM users WHERE email = ?',
            [email]
        );
        return rows[0] || null;
    } catch (err) {
        throw err;
    }
}

/**
 * Find a user by ID (excludes password hash).
 * @param {number} id
 */
async function findById(id) {
    try {
        const [rows] = await pool.query(
            'SELECT id, name, email, created_at FROM users WHERE id = ?',
            [id]
        );
        return rows[0] || null;
    } catch (err) {
        throw err;
    }
}

/**
 * Insert a new user and return the created user without password.
 * @param {{ name: string, email: string, password: string }} userData
 */
async function create({ name, email, password }) {
    try {
        const [result] = await pool.query(
            'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
            [name, email, password]
        );
        return findById(result.insertId);
    } catch (err) {
        throw err;
    }
}

module.exports = { findByEmail, findById, create };
