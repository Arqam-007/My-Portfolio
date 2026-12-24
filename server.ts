import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { initDatabase, closeDatabase, db } from './server/db.ts';
import { assertAuthConfig } from './server/auth.ts';
import apiRouter from './server/routes/api.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Resolve project root whether running from server.ts (dev) or dist-server/server.js (production)
const ROOT_DIR = fs.existsSync(path.resolve(__dirname, 'package.json'))
  ? __dirname
  : path.resolve(__dirname, '..');

// Loads local .env file when present without overriding Hostinger-injected environment variables
dotenv.config({ path: path.resolve(ROOT_DIR, '.env') });

function resolveSiteUrl(req: Request): string {
  const configured = (process.env.APP_URL || process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured;
  }
  const proto = String(req.headers['x-forwarded-proto'] || req.protocol || 'https')
    .split(',')[0]
    .trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  return host ? `${proto}://${host}` : '';
}

function buildAllowedOrigins(): Set<string> {
  const origins = new Set<string>();
  const rawList = [
    process.env.APP_URL,
    process.env.SITE_URL,
    ...(process.env.ALLOWED_ORIGINS || '').split(',')
  ];
  for (const item of rawList) {
    const trimmed = (item || '').trim().replace(/\/+$/, '');
    if (!trimmed) continue;
    try {
      origins.add(new URL(trimmed).origin.toLowerCase());
    } catch {
      // Ignore invalid origin strings
    }
  }
  return origins;
}

async function startServer() {
  // Fail fast in production if JWT_SECRET is missing/weak before opening DB connections
  assertAuthConfig();
  await initDatabase();

  const app = express();
  const parsedPort = parseInt(process.env.PORT || '3000', 10);
  const PORT = Number.isFinite(parsedPort) && parsedPort > 0 && parsedPort <= 65535 ? parsedPort : 3000;
  const isProduction = process.env.NODE_ENV === 'production';
  const forceHttps = process.env.FORCE_HTTPS === 'true';
  const allowedOrigins = buildAllowedOrigins();
  const canonicalOrigin = (() => {
    const raw = (process.env.APP_URL || process.env.SITE_URL || '').trim().replace(/\/+$/, '');
    try {
      return raw ? new URL(raw).origin : '';
    } catch {
      return '';
    }
  })();

  // Trust Hostinger / reverse-proxy headers for HTTPS detection & rate limiting
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Optional HTTP -> HTTPS redirect in production when behind reverse proxy (safe host allowlist)
  if (isProduction && forceHttps) {
    app.use((req, res, next) => {
      const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
      if (proto === 'http' && req.hostname !== 'localhost' && req.hostname !== '127.0.0.1') {
        const reqHost = String(req.headers.host || '').trim().toLowerCase();
        const candidateOrigin = `https://${reqHost}`;
        const safeTargetOrigin = allowedOrigins.has(candidateOrigin)
          ? candidateOrigin
          : canonicalOrigin;
        if (safeTargetOrigin) {
          res.redirect(301, `${safeTargetOrigin}${req.originalUrl}`);
          return;
        }
      }
      next();
    });
  }

  // Production security headers (no X-Frame-Options so iframe preview stays functional)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
    if (isProduction && (req.secure || proto === 'https')) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  // Strict CORS configuration (allows same-origin and explicitly configured origins)
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        try {
          const normalized = new URL(origin).origin.toLowerCase();
          if (
            allowedOrigins.size === 0 ||
            allowedOrigins.has(normalized) ||
            (!isProduction && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(normalized))
          ) {
            callback(null, true);
            return;
          }
        } catch {
          // Reject malformed origin
        }
        callback(null, false);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
    })
  );

  // Body parsing with reasonable limits (allows base64 image uploads)
  app.use(express.json({ limit: '15mb' }));
  app.use(express.urlencoded({ extended: true, limit: '15mb' }));

  // Minimal production request logging for API calls (no secrets or payloads)
  if (isProduction) {
    app.use('/api', (req, res, next) => {
      const start = Date.now();
      res.on('finish', () => {
        const duration = Date.now() - start;
        if (res.statusCode >= 400 || req.path === '/health') {
          console.log(`[api] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
        }
      });
      next();
    });
  }

  // Dynamic SEO endpoints driven by production domain / APP_URL
  app.get('/robots.txt', (req, res) => {
    const siteUrl = resolveSiteUrl(req);
    const lines = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /api/',
      'Disallow: /admin',
      siteUrl ? `Sitemap: ${siteUrl}/sitemap.xml` : ''
    ].filter(Boolean);
    res.type('text/plain').send(lines.join('\n') + '\n');
  });

  app.get('/sitemap.xml', (req, res) => {
    const siteUrl = resolveSiteUrl(req);
    const lastmod = new Date().toISOString().slice(0, 10);
    const base = siteUrl || '';
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${base}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${base}/#services</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${base}/#projects</loc>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${base}/#contact</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
</urlset>
`;
    res.type('application/xml').send(xml);
  });

  // Serve uploaded & public static assets directly
  app.use(
    '/assets',
    express.static(path.resolve(ROOT_DIR, 'public/assets'), {
      maxAge: isProduction ? '7d' : 0
    })
  );

  // Mount API routes
  app.use('/api', apiRouter);

  // 404 handler for unknown API routes (never return HTML for /api/*)
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Serve built SPA in production or Vite middleware in development
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(ROOT_DIR, 'dist');
    app.use(
      express.static(distPath, {
        maxAge: '7d',
        index: false
      })
    );
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(503).send('Production build not found. Run npm run build first.');
      }
    });
  }

  // Centralized production-safe error handler (never expose stack traces or DB internals)
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    if (err?.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    if (err?.type === 'entity.too.large') {
      res.status(413).json({ error: 'Request payload is too large.' });
      return;
    }
    console.error('[server] Request error:', err?.message || err);
    if (!res.headersSent) {
      res.status(500).json({
        error: isProduction ? 'An unexpected server error occurred.' : err?.message || 'Internal server error'
      });
    }
  });

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `[server] Muhammad Umar QA Portfolio running on port ${PORT} (${isProduction ? 'production' : 'development'}, storage: ${db.getStorageMode()})`
    );
  });

  const shutdown = (signal: string) => {
    console.log(`[server] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('[server] Fatal startup error:', err?.message || err);
  process.exit(1);
});
