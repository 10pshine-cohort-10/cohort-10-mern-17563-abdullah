const notesModel = require('../models/notesModel');

function createHttpError(message, statusCode) {
    const err = new Error(message);
    err.statusCode = statusCode;
    return err;
}

/**
 * Get all notes for a user.
 */
async function getNotes(userId) {
    return notesModel.findAllByUserId(userId);
}

/**
 * Get a single note by ID, verifying ownership.
 */
async function getNoteById(id, userId) {
    const note = await notesModel.findById(id);
    if (!note) {
        throw createHttpError('Note not found', 404);
    }
    if (note.user_id !== userId) {
        throw createHttpError('Not authorized to access this note', 403);
    }
    return note;
}

/**
 * Create a new note for a user.
 */
async function createNote({ userId, title, content }) {
    return notesModel.create({
        userId,
        title: title.trim(),
        content: content ?? '',
    });
}

/**
 * Update an existing note after verifying ownership.
 */
async function updateNote(id, userId, { title, content }) {
    const existing = await getNoteById(id, userId);

    const nextTitle = title !== undefined ? title.trim() : existing.title;
    const nextContent = content !== undefined ? content : existing.content;

    return notesModel.update(id, {
        title: nextTitle,
        content: nextContent,
    });
}

/**
 * Delete a note after verifying ownership.
 */
async function deleteNote(id, userId) {
    await getNoteById(id, userId);
    await notesModel.remove(id);
}

module.exports = { getNotes, getNoteById, createNote, updateNote, deleteNote };
