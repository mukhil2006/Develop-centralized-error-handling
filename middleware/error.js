"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = exports.AppError = void 0;
const errors_1 = require("../utils/errors");
// Re-export AppError for backwards compatibility
var errors_2 = require("../utils/errors");
Object.defineProperty(exports, "AppError", { enumerable: true, get: function () { return errors_2.AppError; } });
/**
 * Global Express error handling middleware.
 */
const errorHandler = (err, req, res, next) => {
    const isDev = process.env.NODE_ENV === 'development' || process.env.NODE_ENV !== 'production';
    // Log error details
    if (!err.isOperational || (err.statusCode && err.statusCode >= 500)) {
        // Unexpected system/programming bugs: Log full stack trace
        console.error(`\x1b[31m[Global Error Handler] System Error:\x1b[0m`, err.stack || err);
    }
    else {
        // Expected operational issues: Log warning representation
        console.warn(`\x1b[33m[Global Error Handler] Operational Error:\x1b[0m [${err.errorCode || 'ERROR'}] ${err.message}`);
    }
    // Handle specific library / runtime errors and transform them to AppErrors
    // 1. JSON Parsing SyntaxError (e.g. malformed body in POST request)
    if (err instanceof SyntaxError && 'status' in err && err.status === 400 && 'body' in err) {
        err = new errors_1.BadRequestError('Invalid JSON format in request body.', 'MALFORMED_JSON');
    }
    // 2. JWT Errors from jsonwebtoken
    if (err.name === 'JsonWebTokenError') {
        err = new errors_1.UnauthorizedError('Authentication failed: Invalid token.', 'INVALID_TOKEN');
    }
    else if (err.name === 'TokenExpiredError') {
        err = new errors_1.UnauthorizedError('Authentication failed: Token has expired.', 'TOKEN_EXPIRED');
    }
    // Extract variables for the response payload
    let statusCode = err.statusCode || 500;
    let name = err.name || 'InternalServerError';
    let errorCode = err.errorCode || 'INTERNAL_SERVER_ERROR';
    let message = err.message || 'An unexpected error occurred.';
    let details = err.details || null;
    // Mask unexpected programming errors in production to avoid leaking server secrets/guts
    if (!err.isOperational) {
        statusCode = 500;
        name = 'InternalServerError';
        errorCode = 'INTERNAL_SERVER_ERROR';
        message = isDev ? err.message : 'An unexpected error occurred on the server.';
        details = null;
    }
    res.status(statusCode).json({
        status: 'error',
        error: {
            name,
            code: errorCode,
            message,
            statusCode,
            details,
            ...(isDev && { stack: err.stack }),
        },
    });
};
exports.errorHandler = errorHandler;
