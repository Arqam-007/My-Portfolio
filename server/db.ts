import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import mysql, { Pool, RowDataPacket } from 'mysql2/promise';
import { initialSeedData } from './seedData.ts';
import { resolveMysqlConfig, formatSafeMysqlError } from './mysqlConfig.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = fs.existsSync(path.resolve(__dirname, 'package.json'))
  ? __dirname
  : path.resolve(__dirname, '..');

const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export type StorageMode = 'mysql' | 'local';

export interface AdminUser {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  role: string;
  createdAt: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  clientType: string;
  description: string;
  technologies: string[];
  mainImage: string;
  gallery: string[];
  features: string[];
  challenge: string;
  solution: string;
  results: string;
  demoUrl?: string;
  githubUrl?: string;
  featured: boolean;
  displayOrder: number;
  published: boolean;
  deviceType?: 'desktop' | 'laptop' | 'mobile' | 'tablet';
  showcase3d?: boolean;
  createdAt?: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  icon: string;
  technologies: string[];
  displayOrder: number;
  published: boolean;
}

export interface SkillItem {
  id: string;
  name: string;
  category:
    | 'Core Testing'
    | 'Test Design & Coverage'
    | 'Quality & Reporting'
    | 'API & Documentation'
    | 'Frontend'
    | 'Mobile'
    | 'Backend'
    | 'Database'
    | 'DevOps'
    | 'Other';
  level: number;
  displayOrder: number;
}

export interface ToolItem {
  id: string;
  name: string;
  role: string;
  icon: string;
  displayOrder: number;
}

export interface TestimonialItem {
  id: string;
  clientName: string;
  position: string;
  company: string;
  testimonial: string;
  avatar: string;
  rating: number;
  platform: string;
  published: boolean;
  displayOrder: number;
}

export interface InquiryItem {
  id: string;
  name: string;
  email: string;
  company?: string;
  projectType: string;
  budget: string;
  timeline?: string;
  message: string;
  status: 'New' | 'Contacted' | 'In Progress' | 'Completed' | 'Archived';
  createdAt: string;
}

export interface SiteSettings {
  name: string;
  title: string;
  roleLabel: string;
  heroHeadline: string;
  heroSubtitle: string;
  email: string;
  phone: string;
  location?: string;
  fiverrUrl: string;
  linkedinUrl: string;
  githubUrl: string;
  completedProjects: number;
  satisfiedClients: number;
  yearsExperience: number;
  countriesServed: number;
  seoTitle: string;
  seoDescription: string;
  availabilityStatus: string;
  portraitUrl?: string;
  hero3dEnabled?: boolean;
  constellationEnabled?: boolean;
  architectureVizEnabled?: boolean;
  aiVizEnabled?: boolean;
  particleDensity?: 'low' | 'medium' | 'high';
  siteUrl?: string;
  googleSearchConsole?: string;
  defaultOgImage?: string;
}

export interface AboutData {
  intro: string;
  bio: string;
  highlights: string[];
  resumeUrl: string;
}

export interface DbState {
  users: AdminUser[];
  settings: SiteSettings;
  about: AboutData;
  services: ServiceItem[];
  skills: SkillItem[];
  tools: ToolItem[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  inquiries: InquiryItem[];
}

export interface DashboardSummary {
  stats: {
    totalProjects: number;
    publishedProjects: number;
    totalServices: number;
    publishedServices: number;
    totalSkills: number;
    totalTools: number;
    totalTestimonials: number;
    totalInquiries: number;
    newInquiries: number;
    isMongoConnected: boolean;
    storageMode: StorageMode;
  };
  recentInquiries: InquiryItem[];
  recentProjects: ProjectItem[];
}

let storageMode: StorageMode = 'local';
let mysqlPool: Pool | null = null;
let dbMemoryState: DbState | null = null;

function safeJsonArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((item) => String(item));
  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.map((item) => String(item)) : [];
    } catch {
      return [];
    }
  }
  return [];
}

function toMysqlDateTime(value?: string): string {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 19).replace('T', ' ');
  }
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function toIsoString(value: unknown): string {
  if (!value) return new Date().toISOString();
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function hasPartialDbVars(): boolean {
  const vars = [process.env.DB_HOST, process.env.DB_NAME, process.env.DB_USER];
  const present = vars.filter((v) => Boolean(v && v.trim())).length;
  return present > 0 && present < vars.length;
}

/* ==========================================================================
   LOCAL JSON FALLBACK (Dev / Preview when MySQL env vars are not set)
   ========================================================================== */

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadLocalDb(): DbState {
  ensureDataDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed.projects && parsed.settings) {
        parsed.settings = { ...initialSeedData.settings, ...parsed.settings };
        if (!Array.isArray(parsed.tools) || parsed.tools.length === 0) {
          parsed.tools = initialSeedData.tools;
        }
        if (!Array.isArray(parsed.users)) parsed.users = [];
        if (!Array.isArray(parsed.testimonials)) parsed.testimonials = [];
        if (!Array.isArray(parsed.inquiries)) parsed.inquiries = [];
        return parsed;
      }
    } catch (err) {
      console.warn('[db] Failed to parse local db.json, creating fresh state:', err);
    }
  }

  const users: AdminUser[] = [];
  if (process.env.ADMIN_DEFAULT_EMAIL && process.env.ADMIN_DEFAULT_PASSWORD) {
    const passwordHash = bcrypt.hashSync(process.env.ADMIN_DEFAULT_PASSWORD, 12);
    users.push({
      id: 'user-admin-1',
      email: process.env.ADMIN_DEFAULT_EMAIL.trim().toLowerCase(),
      passwordHash,
      name: 'Muhammad Umar',
      role: 'admin',
      createdAt: new Date().toISOString()
    });
  }

  const newState: DbState = {
    users,
    settings: initialSeedData.settings as unknown as SiteSettings,
    about: initialSeedData.about,
    services: initialSeedData.services as unknown as ServiceItem[],
    skills: initialSeedData.skills as unknown as SkillItem[],
    tools: initialSeedData.tools as unknown as ToolItem[],
    projects: initialSeedData.projects as unknown as ProjectItem[],
    testimonials: initialSeedData.testimonials as unknown as TestimonialItem[],
    inquiries: initialSeedData.inquiries as unknown as InquiryItem[]
  };

  saveLocalDb(newState);
  return newState;
}

function saveLocalDb(state: DbState) {
  ensureDataDir();
  fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

function getLocalState(): DbState {
  if (!dbMemoryState) {
    dbMemoryState = loadLocalDb();
  }
  return dbMemoryState;
}

/* ==========================================================================
   MYSQL / MARIADB MAPPERS
   ========================================================================== */

function mapUserRow(row: RowDataPacket): AdminUser {
  return {
    id: String(row.id),
    email: String(row.email),
    passwordHash: String(row.password_hash),
    name: String(row.name),
    role: String(row.role),
    createdAt: toIsoString(row.created_at)
  };
}

function mapProjectRow(row: RowDataPacket): ProjectItem {
  return {
    id: String(row.id),
    title: String(row.title),
    slug: String(row.slug),
    category: String(row.category),
    clientType: String(row.client_type),
    description: String(row.description),
    technologies: safeJsonArray(row.technologies_json),
    mainImage: String(row.main_image || ''),
    gallery: safeJsonArray(row.gallery_json),
    features: safeJsonArray(row.features_json),
    challenge: String(row.challenge || ''),
    solution: String(row.solution || ''),
    results: String(row.results || ''),
    demoUrl: String(row.demo_url || ''),
    githubUrl: String(row.github_url || ''),
    featured: Boolean(row.featured),
    displayOrder: Number(row.display_order) || 1,
    published: Boolean(row.published),
    deviceType: (row.device_type || 'laptop') as ProjectItem['deviceType'],
    showcase3d: Boolean(row.showcase_3d),
    createdAt: toIsoString(row.created_at)
  };
}

function mapServiceRow(row: RowDataPacket): ServiceItem {
  return {
    id: String(row.id),
    title: String(row.title),
    slug: String(row.slug),
    description: String(row.description),
    icon: String(row.icon || 'CheckSquare'),
    technologies: safeJsonArray(row.technologies_json),
    displayOrder: Number(row.display_order) || 1,
    published: Boolean(row.published)
  };
}

function mapSkillRow(row: RowDataPacket): SkillItem {
  return {
    id: String(row.id),
    name: String(row.name),
    category: String(row.category) as SkillItem['category'],
    level: Number(row.level) || 0,
    displayOrder: Number(row.display_order) || 1
  };
}

function mapToolRow(row: RowDataPacket): ToolItem {
  return {
    id: String(row.id),
    name: String(row.name),
    role: String(row.role || ''),
    icon: String(row.icon || 'Wrench'),
    displayOrder: Number(row.display_order) || 1
  };
}

function mapTestimonialRow(row: RowDataPacket): TestimonialItem {
  return {
    id: String(row.id),
    clientName: String(row.client_name),
    position: String(row.position || ''),
    company: String(row.company || ''),
    testimonial: String(row.testimonial),
    avatar: String(row.avatar || ''),
    rating: Number(row.rating) || 5,
    platform: String(row.platform || 'Direct Reference'),
    published: Boolean(row.published),
    displayOrder: Number(row.display_order) || 1
  };
}

function mapInquiryRow(row: RowDataPacket): InquiryItem {
  return {
    id: String(row.id),
    name: String(row.name),
    email: String(row.email),
    company: String(row.company || ''),
    projectType: String(row.project_type || 'Functional Testing'),
    budget: String(row.budget || 'Discussion / Opportunity'),
    timeline: String(row.timeline || ''),
    message: String(row.message || ''),
    status: String(row.status || 'New') as InquiryItem['status'],
    createdAt: toIsoString(row.created_at)
  };
}

function mapSettingsRow(row: RowDataPacket): SiteSettings {
  return {
    name: String(row.name),
    title: String(row.title),
    roleLabel: String(row.role_label),
    heroHeadline: String(row.hero_headline),
    heroSubtitle: String(row.hero_subtitle),
    email: String(row.email || ''),
    phone: String(row.phone || ''),
    location: String(row.location || ''),
    fiverrUrl: String(row.fiverr_url || ''),
    linkedinUrl: String(row.linkedin_url || ''),
    githubUrl: String(row.github_url || ''),
    completedProjects: Number(row.completed_projects) || 0,
    satisfiedClients: Number(row.satisfied_clients) || 0,
    yearsExperience: Number(row.years_experience) || 0,
    countriesServed: Number(row.countries_served) || 0,
    seoTitle: String(row.seo_title || ''),
    seoDescription: String(row.seo_description || ''),
    availabilityStatus: String(row.availability_status || 'Open to QA Opportunities'),
    portraitUrl: String(row.portrait_url || ''),
    hero3dEnabled: Boolean(row.hero_3d_enabled),
    constellationEnabled: Boolean(row.constellation_enabled),
    architectureVizEnabled: Boolean(row.architecture_viz_enabled),
    aiVizEnabled: Boolean(row.ai_viz_enabled),
    particleDensity: (row.particle_density || 'medium') as SiteSettings['particleDensity'],
    siteUrl: String(row.site_url || ''),
    googleSearchConsole: String(row.google_search_console || ''),
    defaultOgImage: String(row.default_og_image || '')
  };
}

function mapAboutRow(row: RowDataPacket): AboutData {
  return {
    intro: String(row.intro || ''),
    bio: String(row.bio || ''),
    highlights: safeJsonArray(row.highlights_json),
    resumeUrl: String(row.resume_url || '')
  };
}

/* ==========================================================================
   MYSQL INITIALIZATION & SAFE AUTO-SCHEMA
   ========================================================================== */

async function ensureMysqlSchema(pool: Pool) {
  const schemaPath = path.resolve(ROOT_DIR, 'database', 'schema.sql');
  if (!fs.existsSync(schemaPath)) {
    throw new Error('database/schema.sql is missing');
  }
  const sql = fs.readFileSync(schemaPath, 'utf-8');
  const statements = sql
    .replace(/^\s*--.*$/gm, '')
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const stmt of statements) {
    await pool.query(stmt);
  }
}

async function seedAdminFromEnvIfEmpty(pool: Pool) {
  if (!process.env.ADMIN_DEFAULT_EMAIL || !process.env.ADMIN_DEFAULT_PASSWORD) return;
  const [rows] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS count FROM admin_users');
  const count = Number(rows[0]?.count || 0);
  if (count === 0) {
    const hash = await bcrypt.hash(process.env.ADMIN_DEFAULT_PASSWORD, 12);
    await pool.execute(
      `INSERT INTO admin_users (id, email, password_hash, name, role, created_at)
       VALUES (?, ?, ?, ?, 'admin', NOW())`,
      ['user-admin-1', process.env.ADMIN_DEFAULT_EMAIL.trim().toLowerCase(), hash, 'Muhammad Umar']
    );
    console.log('[db] Initial admin user created from environment variables.');
  }
}

async function seedDefaultsIfMysqlEmpty(pool: Pool) {
  const [settingsRows] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS count FROM site_settings');
  if (Number(settingsRows[0]?.count || 0) === 0) {
    const s = initialSeedData.settings;
    await pool.execute(
      `INSERT INTO site_settings (
         id, name, title, role_label, hero_headline, hero_subtitle,
         email, phone, location, fiverr_url, linkedin_url, github_url,
         completed_projects, satisfied_clients, years_experience, countries_served,
         seo_title, seo_description, availability_status, portrait_url,
         hero_3d_enabled, constellation_enabled, architecture_viz_enabled, ai_viz_enabled,
         particle_density, site_url, google_search_console, default_og_image
       ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        s.name,
        s.title,
        s.roleLabel,
        s.heroHeadline,
        s.heroSubtitle,
        s.email,
        s.phone,
        s.location || '',
        s.fiverrUrl,
        s.linkedinUrl,
        s.githubUrl,
        s.completedProjects,
        s.satisfiedClients,
        s.yearsExperience,
        s.countriesServed,
        s.seoTitle,
        s.seoDescription,
        s.availabilityStatus,
        s.portraitUrl || '',
        s.hero3dEnabled !== false ? 1 : 0,
        s.constellationEnabled ? 1 : 0,
        s.architectureVizEnabled ? 1 : 0,
        s.aiVizEnabled ? 1 : 0,
        s.particleDensity || 'medium',
        process.env.APP_URL || process.env.SITE_URL || s.siteUrl || '',
        '',
        ''
      ]
    );
  }

  const [aboutRows] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS count FROM about_content');
  if (Number(aboutRows[0]?.count || 0) === 0) {
    const a = initialSeedData.about;
    await pool.execute(
      `INSERT INTO about_content (id, intro, bio, highlights_json, resume_url)
       VALUES (1, ?, ?, ?, ?)`,
      [a.intro, a.bio, JSON.stringify(a.highlights), a.resumeUrl]
    );
  }
}

export async function initDatabase() {
  const isProduction = process.env.NODE_ENV === 'production';
  const allowLocalFallback = !isProduction || process.env.ALLOW_LOCAL_DB_IN_PROD === 'true';

  let resolved = null;
  try {
    resolved = resolveMysqlConfig(process.env, 10);
  } catch (err) {
    if (!allowLocalFallback) {
      throw err;
    }
    console.warn(
      `[db] WARNING: ${(err as Error)?.message || 'Invalid MySQL configuration.'} Falling back to local store (data/db.json) in development mode.`
    );
  }

  if (resolved) {
    const poolOptions = isProduction
      ? resolved.poolOptions
      : { ...resolved.poolOptions, connectTimeout: Math.min(resolved.poolOptions.connectTimeout ?? 10000, 5000) };
    const pool = mysql.createPool(poolOptions);

    try {
      // Verify connectivity explicitly against Hostinger MySQL / MariaDB
      await pool.query('SELECT 1');
      await ensureMysqlSchema(pool);
      await seedDefaultsIfMysqlEmpty(pool);
      await seedAdminFromEnvIfEmpty(pool);
    } catch (err) {
      await pool.end().catch(() => undefined);
      const safeMsg = formatSafeMysqlError(err);
      if (!allowLocalFallback) {
        throw new Error(safeMsg);
      }
      console.warn(
        `[db] WARNING: ${safeMsg} Falling back to local store (data/db.json) so development preview can run.`
      );
      storageMode = 'local';
      dbMemoryState = loadLocalDb();
      return;
    }

    mysqlPool = pool;
    storageMode = 'mysql';
    console.log(`[db] Connected to Hostinger MySQL/MariaDB database (source: ${resolved.source}).`);
    return;
  }

  if (hasPartialDbVars()) {
    const msg =
      'Incomplete MySQL environment variables detected. Provide DATABASE_URL, or set all of DB_HOST, DB_NAME, and DB_USER.';
    if (!allowLocalFallback) {
      throw new Error(msg);
    }
    console.warn(`[db] WARNING: ${msg} Falling back to local store (data/db.json) in development mode.`);
  } else if (isProduction && process.env.ALLOW_LOCAL_DB_IN_PROD !== 'true') {
    console.warn(
      '[db] WARNING: DATABASE_URL and DB_HOST/DB_NAME/DB_USER are not configured. Running on local file storage (data/db.json). Configure Hostinger MySQL variables for production persistence.'
    );
  } else {
    console.log('[db] Operating on local persistent JSON store (data/db.json).');
  }

  storageMode = 'local';
  dbMemoryState = loadLocalDb();
}

export async function closeDatabase(): Promise<void> {
  if (mysqlPool) {
    const poolToClose = mysqlPool;
    mysqlPool = null;
    await poolToClose.end().catch(() => undefined);
  }
}

export async function checkDatabaseHealth(): Promise<{ ok: boolean; storageMode: StorageMode }> {
  if (storageMode === 'mysql' && mysqlPool) {
    try {
      await mysqlPool.query('SELECT 1');
      return { ok: true, storageMode: 'mysql' };
    } catch {
      return { ok: false, storageMode: 'mysql' };
    }
  }
  return { ok: true, storageMode: 'local' };
}

/* ==========================================================================
   ASYNC UNIFIED DATA REPOSITORY (MySQL/MariaDB + Local Fallback)
   ========================================================================== */

export const db = {
  getStorageMode: (): StorageMode => storageMode,
  getIsMongoConnected: (): boolean => false,

  // USERS
  countUsers: async (): Promise<number> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.query<RowDataPacket[]>('SELECT COUNT(*) AS count FROM admin_users');
      return Number(rows[0]?.count || 0);
    }
    return getLocalState().users.length;
  },

  findUserByEmail: async (email: string): Promise<AdminUser | undefined> => {
    const normalized = email.trim().toLowerCase();
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.execute<RowDataPacket[]>(
        'SELECT * FROM admin_users WHERE LOWER(email) = ? LIMIT 1',
        [normalized]
      );
      return rows[0] ? mapUserRow(rows[0]) : undefined;
    }
    return getLocalState().users.find((u) => u.email.toLowerCase() === normalized);
  },

  findUserById: async (id: string): Promise<AdminUser | undefined> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.execute<RowDataPacket[]>(
        'SELECT * FROM admin_users WHERE id = ? LIMIT 1',
        [id]
      );
      return rows[0] ? mapUserRow(rows[0]) : undefined;
    }
    return getLocalState().users.find((u) => u.id === id);
  },

  createAdminUser: async (data: Omit<AdminUser, 'createdAt'>): Promise<AdminUser> => {
    const createdAt = new Date().toISOString();
    const user: AdminUser = {
      ...data,
      email: data.email.trim().toLowerCase(),
      createdAt
    };

    if (storageMode === 'mysql' && mysqlPool) {
      await mysqlPool.execute(
        `INSERT INTO admin_users (id, email, password_hash, name, role, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [user.id, user.email, user.passwordHash, user.name, user.role, toMysqlDateTime(createdAt)]
      );
      return user;
    }

    const state = getLocalState();
    state.users.push(user);
    saveLocalDb(state);
    return user;
  },

  updateUser: async (id: string, updates: Partial<AdminUser>): Promise<AdminUser | null> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const existing = await db.findUserById(id);
      if (!existing) return null;
      const merged: AdminUser = {
        ...existing,
        ...(updates.name !== undefined ? { name: updates.name } : {}),
        ...(updates.email !== undefined ? { email: updates.email.trim().toLowerCase() } : {}),
        ...(updates.passwordHash !== undefined ? { passwordHash: updates.passwordHash } : {})
      };
      await mysqlPool.execute(
        'UPDATE admin_users SET email = ?, password_hash = ?, name = ? WHERE id = ?',
        [merged.email, merged.passwordHash, merged.name, id]
      );
      return merged;
    }

    const state = getLocalState();
    const index = state.users.findIndex((u) => u.id === id);
    if (index === -1) return null;
    state.users[index] = {
      ...state.users[index],
      ...(updates.name !== undefined ? { name: updates.name } : {}),
      ...(updates.email !== undefined ? { email: updates.email.trim().toLowerCase() } : {}),
      ...(updates.passwordHash !== undefined ? { passwordHash: updates.passwordHash } : {})
    };
    saveLocalDb(state);
    return state.users[index];
  },

  // PROJECTS
  getProjects: async (includeUnpublished = false): Promise<ProjectItem[]> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const sql = includeUnpublished
        ? 'SELECT * FROM projects ORDER BY display_order ASC, created_at DESC'
        : 'SELECT * FROM projects WHERE published = 1 ORDER BY display_order ASC, created_at DESC';
      const [rows] = await mysqlPool.query<RowDataPacket[]>(sql);
      return rows.map(mapProjectRow);
    }

    const state = getLocalState();
    const list = includeUnpublished ? state.projects : state.projects.filter((p) => p.published);
    return [...list].sort((a, b) => a.displayOrder - b.displayOrder);
  },

  getProjectBySlug: async (slug: string): Promise<ProjectItem | undefined> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.execute<RowDataPacket[]>(
        'SELECT * FROM projects WHERE LOWER(slug) = ? LIMIT 1',
        [slug.toLowerCase()]
      );
      return rows[0] ? mapProjectRow(rows[0]) : undefined;
    }
    return getLocalState().projects.find((p) => p.slug.toLowerCase() === slug.toLowerCase());
  },

  getProjectById: async (id: string): Promise<ProjectItem | undefined> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.execute<RowDataPacket[]>(
        'SELECT * FROM projects WHERE id = ? LIMIT 1',
        [id]
      );
      return rows[0] ? mapProjectRow(rows[0]) : undefined;
    }
    return getLocalState().projects.find((p) => p.id === id);
  },

  createProject: async (data: Omit<ProjectItem, 'id'>): Promise<ProjectItem> => {
    const newProject: ProjectItem = {
      ...data,
      id: `proj-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString()
    };

    if (storageMode === 'mysql' && mysqlPool) {
      await mysqlPool.execute(
        `INSERT INTO projects (
           id, title, slug, category, client_type, description,
           technologies_json, main_image, gallery_json, features_json,
           challenge, solution, results, demo_url, github_url,
           featured, display_order, published, device_type, showcase_3d, created_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newProject.id,
          newProject.title,
          newProject.slug,
          newProject.category,
          newProject.clientType,
          newProject.description,
          JSON.stringify(newProject.technologies || []),
          newProject.mainImage || '',
          JSON.stringify(newProject.gallery || []),
          JSON.stringify(newProject.features || []),
          newProject.challenge || '',
          newProject.solution || '',
          newProject.results || '',
          newProject.demoUrl || '',
          newProject.githubUrl || '',
          newProject.featured ? 1 : 0,
          Number(newProject.displayOrder) || 1,
          newProject.published ? 1 : 0,
          newProject.deviceType || 'laptop',
          newProject.showcase3d !== false ? 1 : 0,
          toMysqlDateTime(newProject.createdAt)
        ]
      );
      return newProject;
    }

    const state = getLocalState();
    state.projects.push(newProject);
    saveLocalDb(state);
    return newProject;
  },

  updateProject: async (id: string, data: Partial<ProjectItem>): Promise<ProjectItem | null> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const existing = await db.getProjectById(id);
      if (!existing) return null;
      const merged: ProjectItem = { ...existing, ...data, id: existing.id };
      await mysqlPool.execute(
        `UPDATE projects SET
           title = ?, slug = ?, category = ?, client_type = ?, description = ?,
           technologies_json = ?, main_image = ?, gallery_json = ?, features_json = ?,
           challenge = ?, solution = ?, results = ?, demo_url = ?, github_url = ?,
           featured = ?, display_order = ?, published = ?, device_type = ?, showcase_3d = ?
         WHERE id = ?`,
        [
          merged.title,
          merged.slug,
          merged.category,
          merged.clientType,
          merged.description,
          JSON.stringify(merged.technologies || []),
          merged.mainImage || '',
          JSON.stringify(merged.gallery || []),
          JSON.stringify(merged.features || []),
          merged.challenge || '',
          merged.solution || '',
          merged.results || '',
          merged.demoUrl || '',
          merged.githubUrl || '',
          merged.featured ? 1 : 0,
          Number(merged.displayOrder) || 1,
          merged.published ? 1 : 0,
          merged.deviceType || 'laptop',
          merged.showcase3d !== false ? 1 : 0,
          id
        ]
      );
      return merged;
    }

    const state = getLocalState();
    const index = state.projects.findIndex((p) => p.id === id);
    if (index === -1) return null;
    state.projects[index] = { ...state.projects[index], ...data, id };
    saveLocalDb(state);
    return state.projects[index];
  },

  deleteProject: async (id: string): Promise<boolean> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [result] = await mysqlPool.execute<any>('DELETE FROM projects WHERE id = ?', [id]);
      return Number(result?.affectedRows || 0) > 0;
    }

    const state = getLocalState();
    const initialLen = state.projects.length;
    state.projects = state.projects.filter((p) => p.id !== id);
    if (state.projects.length !== initialLen) {
      saveLocalDb(state);
      return true;
    }
    return false;
  },

  // SERVICES
  getServices: async (includeUnpublished = false): Promise<ServiceItem[]> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const sql = includeUnpublished
        ? 'SELECT * FROM services ORDER BY display_order ASC'
        : 'SELECT * FROM services WHERE published = 1 ORDER BY display_order ASC';
      const [rows] = await mysqlPool.query<RowDataPacket[]>(sql);
      return rows.map(mapServiceRow);
    }

    const state = getLocalState();
    const list = includeUnpublished ? state.services : state.services.filter((s) => s.published);
    return [...list].sort((a, b) => a.displayOrder - b.displayOrder);
  },

  createService: async (data: Omit<ServiceItem, 'id'>): Promise<ServiceItem> => {
    const item: ServiceItem = {
      ...data,
      id: `srv-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`
    };

    if (storageMode === 'mysql' && mysqlPool) {
      await mysqlPool.execute(
        `INSERT INTO services (id, title, slug, description, icon, technologies_json, display_order, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.title,
          item.slug,
          item.description,
          item.icon || 'CheckSquare',
          JSON.stringify(item.technologies || []),
          Number(item.displayOrder) || 1,
          item.published ? 1 : 0
        ]
      );
      return item;
    }

    const state = getLocalState();
    state.services.push(item);
    saveLocalDb(state);
    return item;
  },

  updateService: async (id: string, data: Partial<ServiceItem>): Promise<ServiceItem | null> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.execute<RowDataPacket[]>(
        'SELECT * FROM services WHERE id = ? LIMIT 1',
        [id]
      );
      if (!rows[0]) return null;
      const merged: ServiceItem = { ...mapServiceRow(rows[0]), ...data, id };
      await mysqlPool.execute(
        `UPDATE services SET title = ?, slug = ?, description = ?, icon = ?, technologies_json = ?, display_order = ?, published = ?
         WHERE id = ?`,
        [
          merged.title,
          merged.slug,
          merged.description,
          merged.icon,
          JSON.stringify(merged.technologies || []),
          Number(merged.displayOrder) || 1,
          merged.published ? 1 : 0,
          id
        ]
      );
      return merged;
    }

    const state = getLocalState();
    const index = state.services.findIndex((s) => s.id === id);
    if (index === -1) return null;
    state.services[index] = { ...state.services[index], ...data, id };
    saveLocalDb(state);
    return state.services[index];
  },

  deleteService: async (id: string): Promise<boolean> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [result] = await mysqlPool.execute<any>('DELETE FROM services WHERE id = ?', [id]);
      return Number(result?.affectedRows || 0) > 0;
    }

    const state = getLocalState();
    const len = state.services.length;
    state.services = state.services.filter((s) => s.id !== id);
    if (state.services.length !== len) {
      saveLocalDb(state);
      return true;
    }
    return false;
  },

  // SKILLS
  getSkills: async (): Promise<SkillItem[]> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.query<RowDataPacket[]>(
        'SELECT * FROM skills ORDER BY display_order ASC'
      );
      return rows.map(mapSkillRow);
    }

    return [...getLocalState().skills].sort((a, b) => a.displayOrder - b.displayOrder);
  },

  createSkill: async (data: Omit<SkillItem, 'id'>): Promise<SkillItem> => {
    const item: SkillItem = {
      ...data,
      id: `sk-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`
    };

    if (storageMode === 'mysql' && mysqlPool) {
      await mysqlPool.execute(
        `INSERT INTO skills (id, name, category, level, display_order)
         VALUES (?, ?, ?, ?, ?)`,
        [item.id, item.name, item.category, Number(item.level) || 0, Number(item.displayOrder) || 1]
      );
      return item;
    }

    const state = getLocalState();
    state.skills.push(item);
    saveLocalDb(state);
    return item;
  },

  updateSkill: async (id: string, data: Partial<SkillItem>): Promise<SkillItem | null> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.execute<RowDataPacket[]>(
        'SELECT * FROM skills WHERE id = ? LIMIT 1',
        [id]
      );
      if (!rows[0]) return null;
      const merged: SkillItem = { ...mapSkillRow(rows[0]), ...data, id };
      await mysqlPool.execute(
        'UPDATE skills SET name = ?, category = ?, level = ?, display_order = ? WHERE id = ?',
        [merged.name, merged.category, Number(merged.level) || 0, Number(merged.displayOrder) || 1, id]
      );
      return merged;
    }

    const state = getLocalState();
    const index = state.skills.findIndex((s) => s.id === id);
    if (index === -1) return null;
    state.skills[index] = { ...state.skills[index], ...data, id };
    saveLocalDb(state);
    return state.skills[index];
  },

  deleteSkill: async (id: string): Promise<boolean> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [result] = await mysqlPool.execute<any>('DELETE FROM skills WHERE id = ?', [id]);
      return Number(result?.affectedRows || 0) > 0;
    }

    const state = getLocalState();
    const len = state.skills.length;
    state.skills = state.skills.filter((s) => s.id !== id);
    if (state.skills.length !== len) {
      saveLocalDb(state);
      return true;
    }
    return false;
  },

  // TOOLS
  getTools: async (): Promise<ToolItem[]> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.query<RowDataPacket[]>(
        'SELECT * FROM tools ORDER BY display_order ASC'
      );
      return rows.map(mapToolRow);
    }

    const list = Array.isArray(getLocalState().tools) ? getLocalState().tools : [];
    return [...list].sort((a, b) => a.displayOrder - b.displayOrder);
  },

  createTool: async (data: Omit<ToolItem, 'id'>): Promise<ToolItem> => {
    const item: ToolItem = {
      ...data,
      id: `tool-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`
    };

    if (storageMode === 'mysql' && mysqlPool) {
      await mysqlPool.execute(
        `INSERT INTO tools (id, name, role, icon, display_order)
         VALUES (?, ?, ?, ?, ?)`,
        [item.id, item.name, item.role || '', item.icon || 'Wrench', Number(item.displayOrder) || 1]
      );
      return item;
    }

    const state = getLocalState();
    if (!Array.isArray(state.tools)) state.tools = [];
    state.tools.push(item);
    saveLocalDb(state);
    return item;
  },

  updateTool: async (id: string, data: Partial<ToolItem>): Promise<ToolItem | null> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.execute<RowDataPacket[]>(
        'SELECT * FROM tools WHERE id = ? LIMIT 1',
        [id]
      );
      if (!rows[0]) return null;
      const merged: ToolItem = { ...mapToolRow(rows[0]), ...data, id };
      await mysqlPool.execute(
        'UPDATE tools SET name = ?, role = ?, icon = ?, display_order = ? WHERE id = ?',
        [merged.name, merged.role || '', merged.icon || 'Wrench', Number(merged.displayOrder) || 1, id]
      );
      return merged;
    }

    const state = getLocalState();
    if (!Array.isArray(state.tools)) state.tools = [];
    const index = state.tools.findIndex((t) => t.id === id);
    if (index === -1) return null;
    state.tools[index] = { ...state.tools[index], ...data, id };
    saveLocalDb(state);
    return state.tools[index];
  },

  deleteTool: async (id: string): Promise<boolean> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [result] = await mysqlPool.execute<any>('DELETE FROM tools WHERE id = ?', [id]);
      return Number(result?.affectedRows || 0) > 0;
    }

    const state = getLocalState();
    if (!Array.isArray(state.tools)) state.tools = [];
    const len = state.tools.length;
    state.tools = state.tools.filter((t) => t.id !== id);
    if (state.tools.length !== len) {
      saveLocalDb(state);
      return true;
    }
    return false;
  },

  // TESTIMONIALS / REFERENCES
  getTestimonials: async (includeUnpublished = false): Promise<TestimonialItem[]> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const sql = includeUnpublished
        ? 'SELECT * FROM testimonials ORDER BY display_order ASC'
        : 'SELECT * FROM testimonials WHERE published = 1 ORDER BY display_order ASC';
      const [rows] = await mysqlPool.query<RowDataPacket[]>(sql);
      return rows.map(mapTestimonialRow);
    }

    const state = getLocalState();
    const list = includeUnpublished
      ? state.testimonials
      : state.testimonials.filter((t) => t.published);
    return [...list].sort((a, b) => a.displayOrder - b.displayOrder);
  },

  createTestimonial: async (data: Omit<TestimonialItem, 'id'>): Promise<TestimonialItem> => {
    const item: TestimonialItem = {
      ...data,
      id: `test-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`
    };

    if (storageMode === 'mysql' && mysqlPool) {
      await mysqlPool.execute(
        `INSERT INTO testimonials (
           id, client_name, position, company, testimonial, avatar, rating, platform, published, display_order
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.clientName,
          item.position || '',
          item.company || '',
          item.testimonial,
          item.avatar || '',
          Math.min(5, Math.max(1, Number(item.rating) || 5)),
          item.platform || 'Direct Reference',
          item.published ? 1 : 0,
          Number(item.displayOrder) || 1
        ]
      );
      return item;
    }

    const state = getLocalState();
    state.testimonials.push(item);
    saveLocalDb(state);
    return item;
  },

  updateTestimonial: async (
    id: string,
    data: Partial<TestimonialItem>
  ): Promise<TestimonialItem | null> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.execute<RowDataPacket[]>(
        'SELECT * FROM testimonials WHERE id = ? LIMIT 1',
        [id]
      );
      if (!rows[0]) return null;
      const merged: TestimonialItem = { ...mapTestimonialRow(rows[0]), ...data, id };
      await mysqlPool.execute(
        `UPDATE testimonials SET
           client_name = ?, position = ?, company = ?, testimonial = ?,
           avatar = ?, rating = ?, platform = ?, published = ?, display_order = ?
         WHERE id = ?`,
        [
          merged.clientName,
          merged.position || '',
          merged.company || '',
          merged.testimonial,
          merged.avatar || '',
          Math.min(5, Math.max(1, Number(merged.rating) || 5)),
          merged.platform || 'Direct Reference',
          merged.published ? 1 : 0,
          Number(merged.displayOrder) || 1,
          id
        ]
      );
      return merged;
    }

    const state = getLocalState();
    const index = state.testimonials.findIndex((t) => t.id === id);
    if (index === -1) return null;
    state.testimonials[index] = { ...state.testimonials[index], ...data, id };
    saveLocalDb(state);
    return state.testimonials[index];
  },

  deleteTestimonial: async (id: string): Promise<boolean> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [result] = await mysqlPool.execute<any>('DELETE FROM testimonials WHERE id = ?', [id]);
      return Number(result?.affectedRows || 0) > 0;
    }

    const state = getLocalState();
    const len = state.testimonials.length;
    state.testimonials = state.testimonials.filter((t) => t.id !== id);
    if (state.testimonials.length !== len) {
      saveLocalDb(state);
      return true;
    }
    return false;
  },

  // INQUIRIES
  getInquiries: async (): Promise<InquiryItem[]> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.query<RowDataPacket[]>(
        'SELECT * FROM inquiries ORDER BY created_at DESC'
      );
      return rows.map(mapInquiryRow);
    }

    return [...getLocalState().inquiries].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  createInquiry: async (
    data: Omit<InquiryItem, 'id' | 'createdAt' | 'status'>
  ): Promise<InquiryItem> => {
    const item: InquiryItem = {
      ...data,
      id: `inq-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      status: 'New',
      createdAt: new Date().toISOString()
    };

    if (storageMode === 'mysql' && mysqlPool) {
      await mysqlPool.execute(
        `INSERT INTO inquiries (
           id, name, email, company, project_type, budget, timeline, message, status, created_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'New', ?)`,
        [
          item.id,
          item.name,
          item.email,
          item.company || '',
          item.projectType,
          item.budget,
          item.timeline || '',
          item.message,
          toMysqlDateTime(item.createdAt)
        ]
      );
      return item;
    }

    const state = getLocalState();
    state.inquiries.unshift(item);
    saveLocalDb(state);
    return item;
  },

  updateInquiryStatus: async (
    id: string,
    status: InquiryItem['status']
  ): Promise<InquiryItem | null> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [result] = await mysqlPool.execute<any>(
        'UPDATE inquiries SET status = ? WHERE id = ?',
        [status, id]
      );
      if (Number(result?.affectedRows || 0) === 0) return null;
      const [rows] = await mysqlPool.execute<RowDataPacket[]>(
        'SELECT * FROM inquiries WHERE id = ? LIMIT 1',
        [id]
      );
      return rows[0] ? mapInquiryRow(rows[0]) : null;
    }

    const state = getLocalState();
    const index = state.inquiries.findIndex((i) => i.id === id);
    if (index === -1) return null;
    state.inquiries[index].status = status;
    saveLocalDb(state);
    return state.inquiries[index];
  },

  deleteInquiry: async (id: string): Promise<boolean> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [result] = await mysqlPool.execute<any>('DELETE FROM inquiries WHERE id = ?', [id]);
      return Number(result?.affectedRows || 0) > 0;
    }

    const state = getLocalState();
    const len = state.inquiries.length;
    state.inquiries = state.inquiries.filter((i) => i.id !== id);
    if (state.inquiries.length !== len) {
      saveLocalDb(state);
      return true;
    }
    return false;
  },

  // SETTINGS & ABOUT
  getSettings: async (): Promise<SiteSettings> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.query<RowDataPacket[]>(
        'SELECT * FROM site_settings WHERE id = 1 LIMIT 1'
      );
      if (rows[0]) return mapSettingsRow(rows[0]);
      return initialSeedData.settings as unknown as SiteSettings;
    }

    return getLocalState().settings;
  },

  updateSettings: async (data: Partial<SiteSettings>): Promise<SiteSettings> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const current = await db.getSettings();
      const merged: SiteSettings = { ...current, ...data };
      await mysqlPool.execute(
        `INSERT INTO site_settings (
           id, name, title, role_label, hero_headline, hero_subtitle,
           email, phone, location, fiverr_url, linkedin_url, github_url,
           completed_projects, satisfied_clients, years_experience, countries_served,
           seo_title, seo_description, availability_status, portrait_url,
           hero_3d_enabled, constellation_enabled, architecture_viz_enabled, ai_viz_enabled,
           particle_density, site_url, google_search_console, default_og_image
         ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           title = VALUES(title),
           role_label = VALUES(role_label),
           hero_headline = VALUES(hero_headline),
           hero_subtitle = VALUES(hero_subtitle),
           email = VALUES(email),
           phone = VALUES(phone),
           location = VALUES(location),
           fiverr_url = VALUES(fiverr_url),
           linkedin_url = VALUES(linkedin_url),
           github_url = VALUES(github_url),
           completed_projects = VALUES(completed_projects),
           satisfied_clients = VALUES(satisfied_clients),
           years_experience = VALUES(years_experience),
           countries_served = VALUES(countries_served),
           seo_title = VALUES(seo_title),
           seo_description = VALUES(seo_description),
           availability_status = VALUES(availability_status),
           portrait_url = VALUES(portrait_url),
           hero_3d_enabled = VALUES(hero_3d_enabled),
           constellation_enabled = VALUES(constellation_enabled),
           architecture_viz_enabled = VALUES(architecture_viz_enabled),
           ai_viz_enabled = VALUES(ai_viz_enabled),
           particle_density = VALUES(particle_density),
           site_url = VALUES(site_url),
           google_search_console = VALUES(google_search_console),
           default_og_image = VALUES(default_og_image)`,
        [
          merged.name,
          merged.title,
          merged.roleLabel,
          merged.heroHeadline,
          merged.heroSubtitle,
          merged.email || '',
          merged.phone || '',
          merged.location || '',
          merged.fiverrUrl || '',
          merged.linkedinUrl || '',
          merged.githubUrl || '',
          Number(merged.completedProjects) || 0,
          Number(merged.satisfiedClients) || 0,
          Number(merged.yearsExperience) || 0,
          Number(merged.countriesServed) || 0,
          merged.seoTitle || '',
          merged.seoDescription || '',
          merged.availabilityStatus || 'Open to QA Opportunities',
          merged.portraitUrl || '',
          merged.hero3dEnabled !== false ? 1 : 0,
          merged.constellationEnabled ? 1 : 0,
          merged.architectureVizEnabled ? 1 : 0,
          merged.aiVizEnabled ? 1 : 0,
          merged.particleDensity || 'medium',
          merged.siteUrl || '',
          merged.googleSearchConsole || '',
          merged.defaultOgImage || ''
        ]
      );
      return merged;
    }

    const state = getLocalState();
    state.settings = { ...state.settings, ...data };
    saveLocalDb(state);
    return state.settings;
  },

  getAbout: async (): Promise<AboutData> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const [rows] = await mysqlPool.query<RowDataPacket[]>(
        'SELECT * FROM about_content WHERE id = 1 LIMIT 1'
      );
      if (rows[0]) return mapAboutRow(rows[0]);
      return initialSeedData.about;
    }

    return getLocalState().about;
  },

  updateAbout: async (data: Partial<AboutData>): Promise<AboutData> => {
    if (storageMode === 'mysql' && mysqlPool) {
      const current = await db.getAbout();
      const merged: AboutData = { ...current, ...data };
      await mysqlPool.execute(
        `INSERT INTO about_content (id, intro, bio, highlights_json, resume_url)
         VALUES (1, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           intro = VALUES(intro),
           bio = VALUES(bio),
           highlights_json = VALUES(highlights_json),
           resume_url = VALUES(resume_url)`,
        [
          merged.intro || '',
          merged.bio || '',
          JSON.stringify(merged.highlights || []),
          merged.resumeUrl || ''
        ]
      );
      return merged;
    }

    const state = getLocalState();
    state.about = { ...state.about, ...data };
    saveLocalDb(state);
    return state.about;
  },

  // DASHBOARD SUMMARY
  getDashboardSummary: async (): Promise<DashboardSummary> => {
    const [projects, services, skills, tools, testimonials, inquiries] = await Promise.all([
      db.getProjects(true),
      db.getServices(true),
      db.getSkills(),
      db.getTools(),
      db.getTestimonials(true),
      db.getInquiries()
    ]);

    return {
      stats: {
        totalProjects: projects.length,
        publishedProjects: projects.filter((p) => p.published).length,
        totalServices: services.length,
        publishedServices: services.filter((s) => s.published).length,
        totalSkills: skills.length,
        totalTools: tools.length,
        totalTestimonials: testimonials.length,
        totalInquiries: inquiries.length,
        newInquiries: inquiries.filter((i) => i.status === 'New').length,
        isMongoConnected: false,
        storageMode
      },
      recentInquiries: inquiries.slice(0, 5),
      recentProjects: projects.slice(0, 5)
    };
  }
};
