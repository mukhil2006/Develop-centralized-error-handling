"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const errors_1 = require("../utils/errors");
/**
 * Middleware to authenticate requests using JWT.
 */
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return next(new errors_1.UnauthorizedError('Authentication failed: No token provided.', 'MISSING_TOKEN'));
    }
    const token = authHeader.split(' ')[1];
    const secretKey = process.env.JWT_SECRET || 'default_jwt_secret_key_for_testing';
    try {
        const decoded = jsonwebtoken_1.default.verify(token, secretKey);
        req.user = decoded;
        next();
    }
    catch (error) {
        // Forward the error to let global error handler format it (it will translate JWT specific errors automatically)
        return next(error);
    }
};
exports.authMiddleware = authMiddleware;
