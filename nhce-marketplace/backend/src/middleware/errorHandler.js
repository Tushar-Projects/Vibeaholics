// src/middleware/errorHandler.js

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
    console.error('[Error]', err.message, err.stack);
    const status = err.status || 500;
    return res.status(status).json({ error: err.message || 'Internal server error' });
};

module.exports = errorHandler;
