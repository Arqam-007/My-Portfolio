import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { db, AdminUser } from './db.ts';

const JWT_SECRET = process.env.JWT_SECRET || 'arqam_portfolio_jwt_secret_change_in_production_key_2026';

export interface AuthenticatedRequest extends Request {
  user?: AdminUser;
}

export function generateToken(user: AdminUser): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing or invalid token' });
    return;
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);

  if (!decoded || !decoded.id) {
    res.status(401).json({ error: 'Unauthorized: Token expired or invalid' });
    return;
  }

  const user = db.findUserById(decoded.id);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized: User not found' });
    return;
  }

  req.user = user;
  next();
}

export function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    if (decoded && decoded.id) {
      const user = db.findUserById(decoded.id);
      if (user) {
        req.user = user;
      }
    }
  }
  next();
}
