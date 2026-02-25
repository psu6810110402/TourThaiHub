/**
 * Legacy Express middleware — NOT RECOMMENDED for production.
 * 
 * Use NestJS JwtAuthGuard + RolesGuard instead for:
 * - Proper JWT verification (not just existence check)
 * - Complete Mediation via Passport strategy
 * 
 * This file is kept for backward compatibility but should be
 * replaced with NestJS guards everywhere.
 */
import { Request, Response, NextFunction } from 'express';

export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: Missing or invalid token format' });
  }

  // NOTE: This middleware only checks format, NOT validity.
  // JWT verification is handled by Passport JwtStrategy.
  // For protected routes, use @UseGuards(JwtAuthGuard) instead.
  return next();
};