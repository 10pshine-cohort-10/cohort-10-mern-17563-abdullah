const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const pool = require('./config/db');
const logger = require('./config/logger');
const httpLogger = require('./middleware/httpLogger');

const app = express();

// Security & parsing middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(httpLogger);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const authRoutes = require('./routes/authRoutes');
const notesRoutes = require('./routes/notesRoutes');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
    (req.log || logger).error({ err }, 'Unhandled error');
    const status = err.statusCode || 500;
    res.status(status).json({
        success: false,
        message: err.message || 'Internal server error',
    });
});

const PORT = process.env.PORT || 5000;

async function start() {
    try {
        await pool.query('SELECT 1');
        logger.info(`MySQL connected: ${process.env.MYSQL_DATABASE}`);
        app.listen(PORT, () => {
            logger.info(`Server running on port ${PORT}`);
        });
    } catch (err) {
        logger.error({ err }, 'MySQL connection failed');
        process.exit(1);
    }
}

start();

module.exports = app;
