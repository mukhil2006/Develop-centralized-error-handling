"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InternalServerError = exports.ConflictError = exports.NotFoundError = exports.ForbiddenError = exports.UnauthorizedError = exports.BadRequestError = exports.AppError = void 0;
/**
 * Base custom error class for application errors.
 * Operational errors are trusted errors that we anticipate and can handle safely,
 * showing descriptive messages to the client.
 */
class AppError extends Error {
    statusCode;
    isOperational;
    errorCode;
    details;
    constructor(message, statusCode = 500, errorCode = 'INTERNAL_SERVER_ERROR', details = null) {
        super(message);
        this.name = this.constructor.name;
        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.isOperational = true; // Handled operational errors are safe to expose
        this.details = details;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
/**
 * 400 Bad Request Error
 */
class BadRequestError extends AppError {
    constructor(message = 'Bad Request', errorCode = 'BAD_REQUEST', details = null) {
        super(message, 400, errorCode, details);
    }
}
exports.BadRequestError = BadRequestError;
/**
 * 401 Unauthorized Error
 */
class UnauthorizedError extends AppError {
    constructor(message = 'Unauthorized', errorCode = 'UNAUTHORIZED', details = null) {
        super(message, 401, errorCode, details);
    }
}
exports.UnauthorizedError = UnauthorizedError;
/**
 * 403 Forbidden Error
 */
class ForbiddenError extends AppError {
    constructor(message = 'Forbidden', errorCode = 'FORBIDDEN', details = null) {
        super(message, 403, errorCode, details);
    }
}
exports.ForbiddenError = ForbiddenError;
/**
 * 404 Not Found Error
 */
class NotFoundError extends AppError {
    constructor(message = 'Not Found', errorCode = 'NOT_FOUND', details = null) {
        super(message, 404, errorCode, details);
    }
}
exports.NotFoundError = NotFoundError;
/**
 * 409 Conflict Error
 */
class ConflictError extends AppError {
    constructor(message = 'Conflict', errorCode = 'CONFLICT', details = null) {
        super(message, 409, errorCode, details);
    }
}
exports.ConflictError = ConflictError;
/**
 * 500 Internal Server Error
 */
class InternalServerError extends AppError {
    constructor(message = 'Internal Server Error', errorCode = 'INTERNAL_SERVER_ERROR', details = null) {
        super(message, 500, errorCode, details);
    }
}
exports.InternalServerError = InternalServerError;
