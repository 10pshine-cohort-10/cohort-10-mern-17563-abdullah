const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const pool = require('./config/db');

const app = express();

// Security & parsing middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// TODO: Mount route files here in future PRs
// app.use('/api/auth', require('./routes/authRoutes'));
// app.use('/api/notes', require('./routes/notesRoutes'));

// 404 handler for unknown routes
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

const PORT = process.env.PORT || 5000;

async function start() {
    try {
        await pool.query('SELECT 1');
        console.log(`MySQL connected: ${process.env.MYSQL_DATABASE}`);
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error('MySQL connection failed:', err.code || err.message);
        process.exit(1);
    }
}

start();

module.exports = app;
