const pool = require('../config/db');

/**
 * Get all notes belonging to a user, newest updated first.
 * @param {number} userId
 */
async function findAllByUserId(userId) {
    const [rows] = await pool.query(
        'SELECT id, user_id, title, content, created_at, updated_at FROM notes WHERE user_id = ? ORDER BY updated_at DESC',
        [userId]
    );
    return rows;
}

/**
 * Find a single note by ID.
 * @param {number} id
 */
async function findById(id) {
    const [rows] = await pool.query(
        'SELECT id, user_id, title, content, created_at, updated_at FROM notes WHERE id = ?',
        [id]
    );
    return rows[0] || null;
}

/**
 * Create a new note and return the created record.
 * @param {{ userId: number, title: string, content: string }} noteData
 */
async function create({ userId, title, content }) {
    const [result] = await pool.query(
        'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)',
        [userId, title, content]
    );
    return findById(result.insertId);
}

/**
 * Update a note's title and content and return the updated record.
 * @param {number} id
 * @param {{ title: string, content: string }} noteData
 */
async function update(id, { title, content }) {
    await pool.query(
        'UPDATE notes SET title = ?, content = ? WHERE id = ?',
        [title, content, id]
    );
    return findById(id);
}

/**
 * Delete a note by ID.
 * @param {number} id
 */
async function remove(id) {
    await pool.query('DELETE FROM notes WHERE id = ?', [id]);
}

module.exports = { findAllByUserId, findById, create, update, remove };
