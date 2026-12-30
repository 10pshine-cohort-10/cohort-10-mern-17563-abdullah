const notesService = require('../services/notesService');

function parseId(rawId) {
    const id = Number(rawId);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function handleError(res, err, fallbackMessage) {
    const status = err.statusCode || 500;
    return res.status(status).json({
        success: false,
        message: err.message || fallbackMessage,
    });
}

async function getNotes(req, res) {
    try {
        const notes = await notesService.getNotes(req.user.id);
        return res.status(200).json({
            success: true,
            data: { notes },
        });
    } catch (err) {
        return handleError(res, err, 'Failed to fetch notes');
    }
}

async function getNoteById(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Invalid note ID',
            });
        }

        const note = await notesService.getNoteById(id, req.user.id);
        return res.status(200).json({
            success: true,
            data: { note },
        });
    } catch (err) {
        return handleError(res, err, 'Failed to fetch note');
    }
}

async function createNote(req, res) {
    try {
        const { title, content } = req.body;

        if (!title || typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Title is required',
            });
        }

        const note = await notesService.createNote({
            userId: req.user.id,
            title,
            content,
        });

        return res.status(201).json({
            success: true,
            message: 'Note created successfully',
            data: { note },
        });
    } catch (err) {
        return handleError(res, err, 'Failed to create note');
    }
}

async function updateNote(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Invalid note ID',
            });
        }

        const { title, content } = req.body;
        if (title === undefined && content === undefined) {
            return res.status(400).json({
                success: false,
                message: 'At least title or content is required to update',
            });
        }

        if (title !== undefined && (typeof title !== 'string' || !title.trim())) {
            return res.status(400).json({
                success: false,
                message: 'Title cannot be empty',
            });
        }

        const note = await notesService.updateNote(id, req.user.id, { title, content });
        return res.status(200).json({
            success: true,
            message: 'Note updated successfully',
            data: { note },
        });
    } catch (err) {
        return handleError(res, err, 'Failed to update note');
    }
}

async function deleteNote(req, res) {
    try {
        const id = parseId(req.params.id);
        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Invalid note ID',
            });
        }

        await notesService.deleteNote(id, req.user.id);
        return res.status(200).json({
            success: true,
            message: 'Note deleted successfully',
        });
    } catch (err) {
        return handleError(res, err, 'Failed to delete note');
    }
}

module.exports = { getNotes, getNoteById, createNote, updateNote, deleteNote };
