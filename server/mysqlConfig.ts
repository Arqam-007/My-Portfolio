import type { PoolOptions } from 'mysql2/promise';

export type MysqlConfigSource = 'DATABASE_URL' | 'DB_VARS';

export interface ResolvedMysqlConfig {
  source: MysqlConfigSource;
  poolOptions: PoolOptions;
}

const ALLOWED_PROTOCOLS = new Set(['mysql:', 'mariadb:']);
const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;

function safeDecode(value: string, fieldName: string): string {
  try {
    const decoded = decodeURIComponent(value);
    if (CONTROL_CHAR_REGEX.test(decoded)) {
      throw new Error(`DATABASE_URL contains invalid control characters in ${fieldName}.`);
    }
    return decoded;
  } catch (err) {
    if (err instanceof URIError) {
      throw new Error(
        `DATABASE_URL contains invalid URL encoding in ${fieldName}. URL-encode special characters (for example @ as %40, # as %23, / as %2F).`
      );
    }
    throw err;
  }
}

function parseConnectionLimit(raw: string | undefined, fallback: number): number {
  const parsed = parseInt(raw || '', 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, 50);
}

function parsePort(raw: string | undefined, sourceLabel: string): number {
  if (!raw) return 3306;
  if (!/^\d+$/.test(raw)) {
    throw new Error(`${sourceLabel} port must be a valid integer between 1 and 65535.`);
  }
  const port = parseInt(raw, 10);
  if (port < 1 || port > 65535) {
    throw new Error(`${sourceLabel} port must be between 1 and 65535.`);
  }
  return port;
}

function resolveSslOption(
  searchParams: URLSearchParams | null,
  env: NodeJS.ProcessEnv
): PoolOptions['ssl'] {
  // Explicit DB_SSL=true always enforces verified TLS
  if (env.DB_SSL?.trim().toLowerCase() === 'true') {
    return { rejectUnauthorized: true };
  }

  if (searchParams) {
    const sslRaw = (
      searchParams.get('ssl') ||
      searchParams.get('ssl-mode') ||
      searchParams.get('sslmode') ||
      ''
    )
      .trim()
      .toLowerCase();

    if (
      sslRaw === 'true' ||
      sslRaw === '1' ||
      sslRaw === 'required' ||
      sslRaw === 'require' ||
      sslRaw === 'verify_ca' ||
      sslRaw === 'verify-ca' ||
      sslRaw === 'verify_identity' ||
      sslRaw === 'verify-full'
    ) {
      return { rejectUnauthorized: true };
    }
  }

  return undefined;
}

/**
 * Securely parses a MySQL/MariaDB DATABASE_URL string into an allowlisted mysql2 PoolOptions object.
 * - Never forwards raw URI query parameters (blocks untrusted overrides like multipleStatements=true).
 * - Never includes the raw URL or password in thrown error messages.
 */
export function parseDatabaseUrl(
  rawUrl: string,
  env: NodeJS.ProcessEnv = process.env,
  defaultConnectionLimit = 10
): PoolOptions {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('DATABASE_URL is empty.');
  }
  if (CONTROL_CHAR_REGEX.test(trimmed)) {
    throw new Error('DATABASE_URL contains invalid control characters.');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(
      'Invalid DATABASE_URL format. Expected mysql://user:password@host:3306/database (URL-encode special characters in the password).'
    );
  }

  if (!ALLOWED_PROTOCOLS.has(parsed.protocol.toLowerCase())) {
    throw new Error(
      `Unsupported DATABASE_URL protocol "${parsed.protocol}". Expected mysql:// or mariadb://.`
    );
  }

  // Strip IPv6 brackets if present (e.g. [::1])
  const host = parsed.hostname.replace(/^\[|\]$/g, '').trim();
  if (!host || CONTROL_CHAR_REGEX.test(host)) {
    throw new Error('DATABASE_URL is missing a valid database hostname.');
  }

  const port = parsePort(parsed.port || undefined, 'DATABASE_URL');

  const rawDbSegment = parsed.pathname.replace(/^\/+/, '');
  if (!rawDbSegment) {
    throw new Error('DATABASE_URL is missing the database name path segment.');
  }
  const database = safeDecode(rawDbSegment.split('/')[0], 'database name').trim();
  if (!database || rawDbSegment.includes('/')) {
    throw new Error('DATABASE_URL must specify a single valid database name.');
  }

  const user = safeDecode(parsed.username, 'username');
  if (!user) {
    throw new Error('DATABASE_URL is missing the database username.');
  }

  const password = safeDecode(parsed.password, 'password');

  return {
    host,
    port,
    database,
    user,
    password,
    waitForConnections: true,
    connectionLimit: parseConnectionLimit(env.DB_POOL_LIMIT, defaultConnectionLimit),
    queueLimit: 0,
    connectTimeout: 10000,
    multipleStatements: false,
    charset: 'utf8mb4',
    supportBigNumbers: true,
    ssl: resolveSslOption(parsed.searchParams, env)
  };
}

/**
 * Resolves mysql2 pool options with priority:
 *   1. DATABASE_URL (Hostinger managed Node.js Web Apps default)
 *   2. DB_HOST + DB_NAME + DB_USER (+ optional DB_PORT, DB_PASSWORD, DB_SSL)
 * Returns null when neither is configured (allowing local JSON dev fallback).
 */
export function resolveMysqlConfig(
  env: NodeJS.ProcessEnv = process.env,
  defaultConnectionLimit = 10
): ResolvedMysqlConfig | null {
  const databaseUrl = env.DATABASE_URL?.trim();
  if (databaseUrl) {
    return {
      source: 'DATABASE_URL',
      poolOptions: parseDatabaseUrl(databaseUrl, env, defaultConnectionLimit)
    };
  }

  const host = env.DB_HOST?.trim();
  const database = env.DB_NAME?.trim();
  const user = env.DB_USER?.trim();

  if (host && database && user) {
    return {
      source: 'DB_VARS',
      poolOptions: {
        host,
        port: parsePort(env.DB_PORT?.trim(), 'DB_PORT'),
        database,
        user,
        password: env.DB_PASSWORD ?? '',
        waitForConnections: true,
        connectionLimit: parseConnectionLimit(env.DB_POOL_LIMIT, defaultConnectionLimit),
        queueLimit: 0,
        connectTimeout: 10000,
        multipleStatements: false,
        charset: 'utf8mb4',
        supportBigNumbers: true,
        ssl: resolveSslOption(null, env)
      }
    };
  }

  return null;
}

/**
 * Formats a safe, non-secret troubleshooting hint for common mysql2 connection error codes.
 */
export function formatSafeMysqlError(err: unknown): string {
  const e = err as { code?: string; errno?: number; message?: string };
  const code = e?.code || '';
  switch (code) {
    case 'ER_ACCESS_DENIED_ERROR':
      return 'Database authentication failed (ER_ACCESS_DENIED_ERROR). Check your database username and password (and URL-encode special characters in DATABASE_URL).';
    case 'ER_BAD_DB_ERROR':
      return 'Database not found (ER_BAD_DB_ERROR). Verify the database name in DATABASE_URL or DB_NAME.';
    case 'ECONNREFUSED':
      return 'Connection refused by MySQL/MariaDB (ECONNREFUSED). Verify the host, port (3306), and that the database is reachable from your Hostinger app.';
    case 'ENOTFOUND':
      return 'Database hostname could not be resolved (ENOTFOUND). Check the host in DATABASE_URL or DB_HOST.';
    case 'ETIMEDOUT':
      return 'Database connection timed out (ETIMEDOUT). Verify firewall/Remote MySQL settings and host/port.';
    case 'HANDSHAKE_SSL_ERROR':
    case 'UNABLE_TO_VERIFY_LEAF_SIGNATURE':
      return `TLS/SSL handshake failed (${code}). Check whether your Hostinger MySQL host requires SSL (DB_SSL=true) or local non-SSL connection.`;
    default:
      return code
        ? `MySQL/MariaDB connection error (${code}).`
        : e?.message || 'Unknown MySQL/MariaDB connection error.';
  }
}
