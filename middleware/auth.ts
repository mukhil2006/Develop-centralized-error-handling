import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../utils/errors';

/**
 * Extend standard Express Request to include authenticated user details.
 */
export interface AuthenticatedRequest extends Request {
  user?: any;
}

/**
 * Middleware to authenticate requests using JWT.
 */
export const authMiddleware = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Authentication failed: No token provided.', 'MISSING_TOKEN'));
  }

  const token = authHeader.split(' ')[1];
  const secretKey = process.env.JWT_SECRET || 'default_jwt_secret_key_for_testing';

  try {
    const decoded = jwt.verify(token, secretKey);
    req.user = decoded;
    next();
  } catch (error) {
    // Forward the error to let global error handler format it (it will translate JWT specific errors automatically)
    return next(error);
  }
};
