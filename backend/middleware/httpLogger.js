const crypto = require('crypto');
const pinoHttp = require('pino-http');
const logger = require('../config/logger');

const httpLogger = pinoHttp({
    logger,
    genReqId: (req, res) => {
        const existingId = req.headers['x-request-id'];
        if (existingId) return existingId;
        const id = crypto.randomUUID();
        res.setHeader('x-request-id', id);
        return id;
    },
    customLogLevel: (req, res, err) => {
        if (res.statusCode >= 500 || err) return 'error';
        if (res.statusCode >= 400) return 'warn';
        return 'info';
    },
    customSuccessMessage: (req, res) =>
        `${req.method} ${req.url} completed (${res.statusCode})`,
    customErrorMessage: (req, res, err) =>
        `${req.method} ${req.url} failed (${res.statusCode}): ${err.message}`,
});

module.exports = httpLogger;
