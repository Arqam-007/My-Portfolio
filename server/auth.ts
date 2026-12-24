import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { db, AdminUser } from './db.ts';

const COOKIE_NAME = 'mu_admin_token';
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

const MIN_PROD_JWT_SECRET_LENGTH = 32;
let devEphemeralSecret: string | null = null;

function getJwtSecret(): string {
  const configured = (process.env.JWT_SECRET || '').trim();
  const isProduction = process.env.NODE_ENV === 'production';

  if (configured.length >= MIN_PROD_JWT_SECRET_LENGTH) {
    return configured;
  }

  if (isProduction) {
    throw new Error(
      `JWT_SECRET is missing or too short in production (minimum ${MIN_PROD_JWT_SECRET_LENGTH} characters). Set a strong random JWT_SECRET in your Hostinger environment variables.`
    );
  }

  if (!devEphemeralSecret) {
    devEphemeralSecret = crypto.randomBytes(32).toString('hex');
  }
  return devEphemeralSecret;
}

/**
 * Validates authentication environment configuration at server startup (after dotenv.config()).
 * Fails fast in production if JWT_SECRET is missing or weak. Never logs the secret value.
 */
export function assertAuthConfig(): void {
  getJwtSecret();
}

export interface AuthenticatedRequest extends Request {
  user?: AdminUser;
  authSource?: 'bearer' | 'cookie';
}

export function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  return proto === 'https';
}

function parseCookies(header?: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!header) return result;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        result[key] = decodeURIComponent(val);
      } catch {
        result[key] = val;
      }
    }
  }
  return result;
}

function extractToken(req: Request): { token: string | null; source: 'bearer' | 'cookie' | null } {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const bearerToken = authHeader.slice(7).trim();
    if (bearerToken) return { token: bearerToken, source: 'bearer' };
  }

  const cookies = parseCookies(req.headers.cookie);
  if (cookies[COOKIE_NAME]) {
    return { token: cookies[COOKIE_NAME], source: 'cookie' };
  }

  return { token: null, source: null };
}

function isAllowedOriginForCsrf(req: Request): boolean {
  // Custom header proves same-origin XHR/fetch intent
  if (req.headers['x-requested-with']) return true;

  const origin = req.headers.origin;
  if (!origin) return false;

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const forwardedHost = String(req.headers['x-forwarded-host'] || '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const host = String(req.headers.host || '').trim().toLowerCase();

    if (originHost === host || (forwardedHost && originHost === forwardedHost)) {
      return true;
    }

    const configuredOrigins = [
      process.env.APP_URL,
      process.env.SITE_URL,
      ...(process.env.ALLOWED_ORIGINS || '').split(',')
    ]
      .map((s) => (s || '').trim())
      .filter(Boolean);

    for (const candidate of configuredOrigins) {
      try {
        if (new URL(candidate).host.toLowerCase() === originHost) return true;
      } catch {
        // Ignore malformed entry
      }
    }
  } catch {
    return false;
  }

  return false;
}

export function setAuthCookie(req: Request, res: Response, token: string) {
  const isHttps = isHttpsRequest(req);
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    ...(isHttps ? { partitioned: true } : {}),
    maxAge: SESSION_TTL_SECONDS * 1000,
    path: '/'
  });
}

export function clearAuthCookie(req: Request, res: Response) {
  const isHttps = isHttpsRequest(req);
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    ...(isHttps ? { partitioned: true } : {}),
    path: '/'
  });
}

export function generateToken(user: AdminUser): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    getJwtSecret(),
    { expiresIn: SESSION_TTL_SECONDS }
  );
}

export function verifyToken(token: string): { id?: string; email?: string; role?: string } | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    if (typeof decoded === 'string') return null;
    return decoded as { id?: string; email?: string; role?: string };
  } catch {
    return null;
  }
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { token, source } = extractToken(req);
    if (!token || !source) {
      res.status(401).json({ error: 'Unauthorized: Please sign in to continue.' });
      return;
    }

    // Protect cookie-authenticated state-changing requests against CSRF
    const isMutation = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase());
    if (source === 'cookie' && isMutation && !isAllowedOriginForCsrf(req)) {
      res.status(403).json({ error: 'Forbidden: Cross-origin request rejected.' });
      return;
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.id) {
      res.status(401).json({ error: 'Unauthorized: Session expired or invalid.' });
      return;
    }

    const user = await db.findUserById(decoded.id);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized: Account not found.' });
      return;
    }

    req.user = user;
    req.authSource = source;
    next();
  } catch (err) {
    console.error('[auth] Authentication error:', err);
    res.status(500).json({ error: 'Authentication verification failed.' });
  }
}

export async function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  try {
    const { token, source } = extractToken(req);
    if (token && source) {
      const decoded = verifyToken(token);
      if (decoded && decoded.id) {
        const user = await db.findUserById(decoded.id);
        if (user) {
          req.user = user;
          req.authSource = source;
        }
      }
    }
  } catch {
    // Non-fatal for optional auth
  }
  next();
}
