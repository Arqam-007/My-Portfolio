/**
 * Safe Migration Script: data/db.json -> Hostinger MySQL / MariaDB
 *
 * Usage:
 *   1. Configure DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD in .env
 *   2. Run: npm run db:migrate
 *
 * Safety guarantees:
 *   - NEVER deletes or modifies data/db.json
 *   - NEVER drops tables or wipes existing MySQL rows
 *   - Runs inside a single SQL transaction (rolls back on error)
 *   - Uses parameterized prepared statements and idempotent upserts
 *   - Verifies final table row counts after committing
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SCHEMA_FILE = path.join(__dirname, 'schema.sql');
const SOURCE_DB_FILE = path.join(ROOT_DIR, 'data', 'db.json');

function toMysqlDateTime(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 19).replace('T', ' ');
  }
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function validateEnv() {
  const required = ['DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`Missing required database environment variables: ${missing.join(', ')}`);
    console.error('Copy .env.example to .env and fill in your Hostinger MySQL credentials.');
    process.exit(1);
  }
}

async function runMigration() {
  validateEnv();

  if (!fs.existsSync(SOURCE_DB_FILE)) {
    console.error(`Source file not found: ${SOURCE_DB_FILE}`);
    process.exit(1);
  }

  const rawData = fs.readFileSync(SOURCE_DB_FILE, 'utf-8');
  const source = JSON.parse(rawData);

  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT || '3306', 10),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    waitForConnections: true,
    connectionLimit: 4,
    multipleStatements: false,
    charset: 'utf8mb4',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined
  });

  const conn = await pool.getConnection();

  try {
    console.log('Connected to MySQL/MariaDB. Applying schema...');
    const schemaSql = fs.readFileSync(SCHEMA_FILE, 'utf-8');
    const statements = schemaSql
      .split(/;\s*\n/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith('--'));

    for (const stmt of statements) {
      await conn.query(stmt);
    }

    console.log('Schema ready. Beginning transactional data migration...');
    await conn.beginTransaction();

    // 1. Admin Users (preserve existing migrated hashes or use env override if explicitly requested)
    const users = Array.isArray(source.users) ? source.users : [];
    for (const u of users) {
      await conn.execute(
        `INSERT INTO admin_users (id, email, password_hash, name, role, created_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           role = VALUES(role)`,
        [
          u.id,
          String(u.email).trim().toLowerCase(),
          u.passwordHash,
          u.name || 'Muhammad Umar',
          u.role || 'admin',
          toMysqlDateTime(u.createdAt)
        ]
      );
    }

    // Optional: ensure env-defined admin exists when requested
    if (process.env.ADMIN_DEFAULT_EMAIL && process.env.ADMIN_DEFAULT_PASSWORD && users.length === 0) {
      const hash = await bcrypt.hash(process.env.ADMIN_DEFAULT_PASSWORD, 12);
      await conn.execute(
        `INSERT INTO admin_users (id, email, password_hash, name, role, created_at)
         VALUES (?, ?, ?, ?, 'admin', NOW())
         ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)`,
        ['user-admin-1', process.env.ADMIN_DEFAULT_EMAIL.trim().toLowerCase(), hash, 'Muhammad Umar']
      );
    }

    // 2. Site Settings
    if (source.settings) {
      const s = source.settings;
      await conn.execute(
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
           site_url = VALUES(site_url)`,
        [
          s.name || 'Muhammad Umar',
          s.title || 'QA Tester | Software Quality Assurance',
          s.roleLabel || 'QA TESTER',
          s.heroHeadline || '',
          s.heroSubtitle || '',
          s.email || '',
          s.phone || '',
          s.location || '',
          s.fiverrUrl || '',
          s.linkedinUrl || '',
          s.githubUrl || '',
          Number(s.completedProjects) || 0,
          Number(s.satisfiedClients) || 0,
          Number(s.yearsExperience) || 0,
          Number(s.countriesServed) || 0,
          s.seoTitle || '',
          s.seoDescription || '',
          s.availabilityStatus || 'Open to QA Opportunities',
          s.portraitUrl || '',
          s.hero3dEnabled !== false ? 1 : 0,
          s.constellationEnabled ? 1 : 0,
          s.architectureVizEnabled ? 1 : 0,
          s.aiVizEnabled ? 1 : 0,
          s.particleDensity || 'medium',
          process.env.APP_URL || s.siteUrl || '',
          s.googleSearchConsole || '',
          s.defaultOgImage || ''
        ]
      );
    }

    // 3. About Content
    if (source.about) {
      const a = source.about;
      await conn.execute(
        `INSERT INTO about_content (id, intro, bio, highlights_json, resume_url)
         VALUES (1, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           intro = VALUES(intro),
           bio = VALUES(bio),
           highlights_json = VALUES(highlights_json),
           resume_url = VALUES(resume_url)`,
        [a.intro || '', a.bio || '', JSON.stringify(a.highlights || []), a.resumeUrl || '']
      );
    }

    // 4. Services
    const services = Array.isArray(source.services) ? source.services : [];
    for (const srv of services) {
      await conn.execute(
        `INSERT INTO services (id, title, slug, description, icon, technologies_json, display_order, published)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           slug = VALUES(slug),
           description = VALUES(description),
           icon = VALUES(icon),
           technologies_json = VALUES(technologies_json),
           display_order = VALUES(display_order),
           published = VALUES(published)`,
        [
          srv.id,
          srv.title,
          srv.slug,
          srv.description,
          srv.icon || 'CheckSquare',
          JSON.stringify(srv.technologies || []),
          Number(srv.displayOrder) || 1,
          srv.published !== false ? 1 : 0
        ]
      );
    }

    // 5. Skills
    const skills = Array.isArray(source.skills) ? source.skills : [];
    for (const sk of skills) {
      await conn.execute(
        `INSERT INTO skills (id, name, category, level, display_order)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           category = VALUES(category),
           level = VALUES(level),
           display_order = VALUES(display_order)`,
        [sk.id, sk.name, sk.category || 'Core Testing', Number(sk.level) || 0, Number(sk.displayOrder) || 1]
      );
    }

    // 6. Tools
    const tools = Array.isArray(source.tools) ? source.tools : [];
    for (const t of tools) {
      await conn.execute(
        `INSERT INTO tools (id, name, role, icon, display_order)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           role = VALUES(role),
           icon = VALUES(icon),
           display_order = VALUES(display_order)`,
        [t.id, t.name, t.role || '', t.icon || 'Wrench', Number(t.displayOrder) || 1]
      );
    }

    // 7. Projects
    const projects = Array.isArray(source.projects) ? source.projects : [];
    for (const p of projects) {
      await conn.execute(
        `INSERT INTO projects (
           id, title, slug, category, client_type, description,
           technologies_json, main_image, gallery_json, features_json,
           challenge, solution, results, demo_url, github_url,
           featured, display_order, published, device_type, showcase_3d, created_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           slug = VALUES(slug),
           category = VALUES(category),
           client_type = VALUES(client_type),
           description = VALUES(description),
           technologies_json = VALUES(technologies_json),
           main_image = VALUES(main_image),
           gallery_json = VALUES(gallery_json),
           features_json = VALUES(features_json),
           challenge = VALUES(challenge),
           solution = VALUES(solution),
           results = VALUES(results),
           demo_url = VALUES(demo_url),
           github_url = VALUES(github_url),
           featured = VALUES(featured),
           display_order = VALUES(display_order),
           published = VALUES(published),
           device_type = VALUES(device_type),
           showcase_3d = VALUES(showcase_3d)`,
        [
          p.id,
          p.title,
          p.slug,
          p.category || 'QA Practice',
          p.clientType || 'QA Practice Project',
          p.description || '',
          JSON.stringify(p.technologies || []),
          p.mainImage || '',
          JSON.stringify(p.gallery || []),
          JSON.stringify(p.features || []),
          p.challenge || '',
          p.solution || '',
          p.results || '',
          p.demoUrl || '',
          p.githubUrl || '',
          p.featured ? 1 : 0,
          Number(p.displayOrder) || 1,
          p.published !== false ? 1 : 0,
          p.deviceType || 'laptop',
          p.showcase3d !== false ? 1 : 0,
          toMysqlDateTime(p.createdAt)
        ]
      );
    }

    // 8. Testimonials
    const testimonials = Array.isArray(source.testimonials) ? source.testimonials : [];
    for (const tm of testimonials) {
      await conn.execute(
        `INSERT INTO testimonials (
           id, client_name, position, company, testimonial, avatar, rating, platform, published, display_order
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           client_name = VALUES(client_name),
           position = VALUES(position),
           company = VALUES(company),
           testimonial = VALUES(testimonial),
           avatar = VALUES(avatar),
           rating = VALUES(rating),
           platform = VALUES(platform),
           published = VALUES(published),
           display_order = VALUES(display_order)`,
        [
          tm.id,
          tm.clientName,
          tm.position || '',
          tm.company || '',
          tm.testimonial,
          tm.avatar || '',
          Number(tm.rating) || 5,
          tm.platform || 'Direct Reference',
          tm.published !== false ? 1 : 0,
          Number(tm.displayOrder) || 1
        ]
      );
    }

    // 9. Inquiries
    const inquiries = Array.isArray(source.inquiries) ? source.inquiries : [];
    for (const inq of inquiries) {
      await conn.execute(
        `INSERT INTO inquiries (
           id, name, email, company, project_type, budget, timeline, message, status, created_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           status = VALUES(status)`,
        [
          inq.id,
          inq.name,
          String(inq.email).trim().toLowerCase(),
          inq.company || '',
          inq.projectType || 'Functional Testing',
          inq.budget || 'Discussion / Opportunity',
          inq.timeline || '',
          inq.message || '',
          inq.status || 'New',
          toMysqlDateTime(inq.createdAt)
        ]
      );
    }

    await conn.commit();

    // Verification counts
    const tables = [
      'admin_users',
      'site_settings',
      'about_content',
      'services',
      'skills',
      'tools',
      'projects',
      'testimonials',
      'inquiries'
    ];
    console.log('\nMigration committed successfully. Row counts:');
    for (const table of tables) {
      const [rows] = await conn.query(`SELECT COUNT(*) AS count FROM ${table}`);
      console.log(`  - ${table}: ${rows[0].count}`);
    }
    console.log('\nOriginal data/db.json was NOT modified.');
  } catch (err) {
    await conn.rollback();
    console.error('Migration failed and was rolled back:', err);
    process.exitCode = 1;
  } finally {
    conn.release();
    await pool.end();
  }
}

runMigration();
