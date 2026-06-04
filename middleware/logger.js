"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loggerMiddleware = void 0;
/**
 * Middleware to log HTTP requests, status codes, and response times.
 */
const loggerMiddleware = (req, res, next) => {
    const start = process.hrtime();
    const timestamp = new Date().toISOString();
    res.on('finish', () => {
        const diff = process.hrtime(start);
        const timeInMs = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(3);
        const { method, originalUrl } = req;
        const { statusCode } = res;
        // ANSI colors for prettier console logging
        let statusColor = '\x1b[32m'; // Green for success (2xx)
        if (statusCode >= 300 && statusCode < 400) {
            statusColor = '\x1b[36m'; // Cyan for redirects (3xx)
        }
        else if (statusCode >= 400 && statusCode < 500) {
            statusColor = '\x1b[33m'; // Yellow for client errors (4xx)
        }
        else if (statusCode >= 500) {
            statusColor = '\x1b[31m'; // Red for server errors (5xx)
        }
        const resetColor = '\x1b[0m';
        console.log(`[${timestamp}] ${method} ${originalUrl} -> ${statusColor}${statusCode}${resetColor} - ${timeInMs}ms`);
    });
    next();
};
exports.loggerMiddleware = loggerMiddleware;
