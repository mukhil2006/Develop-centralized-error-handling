"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const logger_1 = require("./middleware/logger");
const error_1 = require("./middleware/error");
const auth_1 = require("./middleware/auth");
const catchAsync_1 = require("./utils/catchAsync");
const errors_1 = require("./utils/errors");
// Load environment variables
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3000;
// Enable CORS & JSON request body parsing
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Register Request Logger Middleware
app.use(logger_1.loggerMiddleware);
/**
 * Public Status Route
 */
app.get('/api/status', (req, res) => {
    res.json({
        status: 'success',
        message: 'API is running smoothly',
        timestamp: new Date().toISOString(),
    });
});
/**
 * Route to generate a JWT for testing
 */
app.post('/api/auth/token', (req, res) => {
    const { userId, username } = req.body;
    if (!userId || !username) {
        throw new errors_1.BadRequestError('userId and username are required in the request body.', 'MISSING_CREDENTIALS');
    }
    const secretKey = process.env.JWT_SECRET || 'default_jwt_secret_key_for_testing';
    const token = jsonwebtoken_1.default.sign({ userId, username }, secretKey, { expiresIn: '1h' });
    res.json({
        status: 'success',
        token,
    });
});
/**
 * Protected Route (requires authMiddleware)
 */
app.get('/api/protected', auth_1.authMiddleware, (req, res) => {
    res.json({
        status: 'success',
        message: 'You have accessed a protected route!',
        user: req.user,
    });
});
/**
 * Route to test operational error handling (400 Bad Request)
 */
app.get('/api/error/operational', (req, res) => {
    throw new errors_1.BadRequestError('This is a simulated operational error (BadRequestError).', 'SIMULATED_BAD_REQUEST');
});
/**
 * Route to test async operational error handling caught by catchAsync
 */
app.get('/api/error/async', (0, catchAsync_1.catchAsync)(async (req, res) => {
    // Simulate async operation (e.g. database query delay)
    await new Promise((resolve) => setTimeout(resolve, 50));
    throw new errors_1.NotFoundError('Simulated async resource not found.', 'RESOURCE_NOT_FOUND');
}));
/**
 * Route to test unhandled runtime crash handling (500 Internal Server Error)
 * Express 4 handles exceptions thrown synchronously within handlers and routes them to errorHandler automatically.
 */
app.get('/api/error/crash', (req, res) => {
    // Intentional Null Reference Error (unhandled runtime crash)
    const obj = null;
    console.log(obj.someProperty);
});
/**
 * Route to test unhandled promise rejection (Process Exit)
 * We respond immediately first so the client gets a receipt before the server terminates.
 */
app.get('/api/error/unhandled-rejection', (req, res) => {
    res.status(202).json({
        status: 'success',
        message: 'Triggered unhandled rejection. Server will exit gracefully in 100ms.',
    });
    setTimeout(() => {
        Promise.reject(new Error('Simulated unhandled promise rejection outside route flow.'));
    }, 100);
});
/**
 * Route to test uncaught exception outside express context (Process Exit)
 */
app.get('/api/error/uncaught-exception', (req, res) => {
    res.status(202).json({
        status: 'success',
        message: 'Triggered uncaught exception. Server will exit gracefully in 100ms.',
    });
    setTimeout(() => {
        throw new Error('Simulated uncaught exception outside route flow.');
    }, 100);
});
/**
 * Catch-all route handler for 404 errors
 */
app.use('*', (req, res, next) => {
    next(new errors_1.NotFoundError(`Route ${req.originalUrl} not found.`, 'ROUTE_NOT_FOUND'));
});
// Register Global Error Handling Middleware (must be registered last)
app.use(error_1.errorHandler);
const server = app.listen(PORT, () => {
    console.log(`\x1b[35m[Server]\x1b[0m Server started on http://localhost:${PORT}`);
    console.log(`\x1b[35m[Server]\x1b[0m Open API status check: http://localhost:${PORT}/api/status`);
});
/**
 * Graceful shutdown procedure.
 */
const gracefulShutdown = (signal, code = 0) => {
    console.log(`\n\x1b[33m[Server]\x1b[0m Received ${signal}. Starting graceful shutdown...`);
    // Close HTTP server
    server.close(() => {
        console.log('\x1b[32m[Server]\x1b[0m HTTP server closed.');
        console.log('\x1b[32m[Server]\x1b[0m Process terminated.');
        process.exit(code);
    });
    // Set timeout to force close connections if they hang
    setTimeout(() => {
        console.error('\x1b[31m[Server]\x1b[0m Forced shutdown: Connections did not close in time.');
        process.exit(1);
    }, 10000);
};
// Process-level exception handling
process.on('unhandledRejection', (reason) => {
    console.error('\x1b[31m[Process Unhandled Rejection]\x1b[0m', reason.stack || reason);
    gracefulShutdown('unhandledRejection', 1);
});
process.on('uncaughtException', (err) => {
    console.error('\x1b[31m[Process Uncaught Exception]\x1b[0m', err.stack || err);
    gracefulShutdown('uncaughtException', 1);
});
// UNIX signal handling
process.on('SIGTERM', () => gracefulShutdown('SIGTERM', 0));
process.on('SIGINT', () => gracefulShutdown('SIGINT', 0));
