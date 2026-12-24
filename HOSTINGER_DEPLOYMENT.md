# Hostinger Deployment Guide — `um3rmalik.info`

**Portfolio:** Muhammad Umar — QA Tester | Software Quality Assurance  
**Domain:** `https://um3rmalik.info` (plus `https://www.um3rmalik.info`)  
**Hosting Plan:** Hostinger Unlimited Shared Hosting (managed Node.js Web Apps)  
**Stack:** React 19 + Vite 8 frontend (`dist/`) served by Express 4 + Node.js (`dist-server/server.js`) with **Hostinger MySQL / MariaDB** via `mysql2`

---

## 1. Architecture & Compatibility Notes

- **Full-stack Node.js Web App:** Public portfolio, Admin Panel (`/#admin`), contact form storage, authentication, and image uploads all run through `dist-server/server.js`.
- **Database connection priority:** The backend and migration script both use `mysql2` and connect to **Hostinger MySQL / MariaDB** using:
  1. **`DATABASE_URL`** (primary — provided by Hostinger managed Node.js Web Apps), OR
  2. **`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`** (automatic fallback when `DATABASE_URL` is unset).
- **No silent production fallback:** When `NODE_ENV=production` and MySQL variables are configured (or partially configured), the app fails fast on startup if MySQL is unreachable or misconfigured rather than silently falling back to `data/db.json`.
  - *(Note: In non-production dev/preview mode only — `NODE_ENV !== 'production'` — unreachable MySQL logs a safe warning and falls back to `data/db.json` so preview keeps running.)*
- **Data safety:** `data/db.json` is never modified or deleted by `npm run db:migrate`. All tables use `CREATE TABLE IF NOT EXISTS`, and all inserts use parameterized `ON DUPLICATE KEY UPDATE` upserts.
- **Optional integrations:** Cloudinary media storage and Hostinger SMTP email notifications are completely optional for initial deployment.

---

## 2. Node.js Version — Confirmed Compatible (`Node.js 22.x`)

Your Hostinger selection of **Node.js 22.x** satisfies every dependency in this repository:

| Dependency | Required Node.js Version | Status on Node.js 22.x |
| --- | --- | --- |
| `mysql2@3.27.0` | `>= 8.0` | Compatible |
| `express@4.22.3` | `>= 0.10` | Compatible |
| `esbuild@0.25.12` | `>= 18` | Compatible |
| `nodemailer@11.1.0` | `>= 20.0.0` | Compatible |
| `vite@8.3.3` & `@vitejs/plugin-react@6.1.2` | `^20.19.0 \|\| >= 22.12.0` | Compatible (confirm patch is `>= 22.12`) |

---

## 3. Build & Startup Commands

```bash
npm install
npm run build:client   # Hostinger's fixed build command — builds BOTH dist/ and dist-server/server.js
npm start
```

| Script | What It Does |
| --- | --- |
| `npm run dev` | Local development server (`tsx server.ts`) |
| `npm run build:client` | **Hostinger build command:** runs `vite build` (`dist/`) followed by `npm run build:server` (`dist-server/server.js`) |
| `npm run build:server` | Bundles Express backend into `dist-server/server.js` via `esbuild` (`0.28.x`) |
| `npm run build` | Alias for `npm run build:client` (builds both `dist/` and `dist-server/server.js` once) |
| `npm start` | Starts production server (`node dist-server/server.js`) |
| `npm run db:migrate` | Transactional, duplicate-safe import of `data/db.json` into MySQL/MariaDB |
| `npm run lint` | TypeScript type check (`tsc --noEmit`) |

Do **not** hardcode `PORT`; `server.ts` reads `process.env.PORT` injected by Hostinger (defaulting to `3000` only if unset).

---

## 4. Database Setup, Privileges & Migration

### Required MySQL User Privileges

Confirm your Hostinger MySQL user has these privileges on your database (standard on Hostinger-created database users):

- `CREATE` and `INDEX` (for automatic idempotent `CREATE TABLE IF NOT EXISTS` in `database/schema.sql`)
- `SELECT`, `INSERT`, `UPDATE`, `DELETE` (for portfolio CRUD, contact messages, admin auth, and `npm run db:migrate`)

No `DROP`, `TRUNCATE`, or `ALTER` privileges are required by the application or migration script.

### Option A — Automatic Schema Creation on First Start

Once `DATABASE_URL` (or `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`) is configured, `npm start` connects via `mysql2`, verifies `SELECT 1`, executes all 9 `CREATE TABLE IF NOT EXISTS` statements from `database/schema.sql`, and seeds default `site_settings` and `about_content` if empty.

### Option B — Manual Schema Import via phpMyAdmin

In **Hostinger hPanel → Databases → phpMyAdmin**, select your database and import `database/schema.sql`. (Optionally import `database/seed.sql` if you want the public QA portfolio sample content without running `npm run db:migrate`.)

### Safe Data Migration (`data/db.json` → Hostinger MySQL)

1. Temporarily provide your Hostinger `DATABASE_URL` (or `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`) in `.env` or your shell environment.
   - If running outside Hostinger, temporarily add your IP under **hPanel → Databases → Remote MySQL**, then remove it after migration.
2. Run:
   ```bash
   npm run db:migrate
   ```
3. Safety guarantees in `database/migrate-from-json.mjs`:
   - Reads `data/db.json` only — **never modifies or deletes it**.
   - Runs all 9 tables inside a **single SQL transaction** (rolls back cleanly on any error).
   - Uses `INSERT ... ON DUPLICATE KEY UPDATE` keyed by primary key (`id`) and unique keys (`email`, `slug`), so re-running it updates existing rows instead of creating duplicates.
   - Preserves existing admin password hashes (never overwrites an already-changed admin password).
   - Never prints credentials or the raw `DATABASE_URL` in error logs.
   - Prints verified row counts for all 9 tables after committing.

---

## 5. Production Environment Variables for `https://um3rmalik.info`

Configure these in **Hostinger hPanel → Websites → Manage → Node.js Web App → Environment Variables**.  
**Never commit `.env`, passwords, or `JWT_SECRET` to Git, and never prefix server secrets with `VITE_`.**

### Required for Initial Launch

```env
NODE_ENV=production
APP_URL=https://um3rmalik.info
SITE_URL=https://um3rmalik.info
ALLOWED_ORIGINS=https://um3rmalik.info,https://www.um3rmalik.info
FORCE_HTTPS=true

# Primary database connection (copy exact value from Hostinger — URL-encode special chars in password)
DATABASE_URL=mysql://YOUR_DB_USER:YOUR_URL_ENCODED_PASSWORD@YOUR_HOSTINGER_DB_HOST:3306/YOUR_DB_NAME
DB_SSL=false
DB_POOL_LIMIT=10

# Strong random signing secret (MANDATORY in production — minimum 32 characters; fails safely if missing)
JWT_SECRET=YOUR_GENERATED_HEX_SECRET
```

Generate a strong `JWT_SECRET` locally (produces 96 hex characters — enter privately in Hostinger hPanel, never commit to GitHub):

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> **Mandatory startup guard:** In production (`NODE_ENV=production`), `server/auth.ts` enforces that `JWT_SECRET` is set and at least **32 characters** long, with **no hardcoded fallback**. If missing or too short, the server exits safely before connecting to MySQL.  
> **Fallback DB variables:** If you leave `DATABASE_URL` empty, set all of `DB_HOST`, `DB_PORT` (`3306`), `DB_NAME`, `DB_USER`, and `DB_PASSWORD` instead.  
> **Special characters in `DATABASE_URL`:** URL-encode characters in the password (`@` → `%40`, `#` → `%23`, `/` → `%2F`, `%` → `%25`, `?` → `%3F`).  
> **TLS/SSL:** Keep `DB_SSL=false` unless Hostinger specifies TLS is required for your database host. Setting `DB_SSL=true` (or `?ssl=true` / `?ssl-mode=REQUIRED`) enforces verified TLS (`rejectUnauthorized: true`).

### Optional — Initial Admin Setup

- **If you migrated `data/db.json`:** Leave `ADMIN_DEFAULT_EMAIL` and `ADMIN_DEFAULT_PASSWORD` empty, sign in at `https://um3rmalik.info/#admin` with your existing migrated account, and immediately update the email/password inside Admin Settings.
- **If starting with an empty database:** Either visit `https://um3rmalik.info/#admin` to complete the one-time **Create Your Admin Account** setup screen (locks permanently once the first admin exists), **OR** set `ADMIN_DEFAULT_EMAIL` + `ADMIN_DEFAULT_PASSWORD` (min 10 chars) before first boot and remove `ADMIN_DEFAULT_PASSWORD` after signing in.

### Optional — Hostinger SMTP Email Notifications

Not required for launch (contact form messages are always saved to MySQL and visible in **Admin → Inquiries**). Add when ready:

```env
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-address@um3rmalik.info
SMTP_PASS=your-mailbox-password
SMTP_FROM=Muhammad Umar Portfolio <your-address@um3rmalik.info>
CONTACT_NOTIFICATION_EMAIL=your-receiving-email
```

### Optional — Cloudinary Media Storage

Not required for launch (local uploads save safely under `<app-root>/public/assets/` and mirror to `dist/assets/`). Recommended later so uploaded images stay independent of rebuilds/redeploys:

```env
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

*(Allowed image formats: `PNG`, `JPG`, `JPEG`, `WEBP`, `GIF`. SVG blocked. Max size: `5 MB` portrait, `8 MB` project/tool images.)*

### Optional — Frontend API Override

Leave `VITE_API_BASE_URL` empty because the React app and Express API share `https://um3rmalik.info`.

---

## 6. Deploy Steps on Hostinger (Connected GitHub Repository + Node.js 22.x)

1. Confirm your GitHub push excludes `.env`, `node_modules/`, `dist/`, and `dist-server/` (already listed in `.gitignore`).
2. In **Hostinger hPanel → Websites → Manage → Node.js Web App**:
   - **Repository:** your connected GitHub repository and production branch
   - **Node.js version:** `22.x` (already selected)
   - **Build command:** `npm run build:client` *(fixed by Hostinger; configured in `package.json` to build both `dist/` and `dist-server/server.js`)*
   - **Start command:** `npm start`
   - **Entry file:** `dist-server/server.js`
3. Open **Environment Variables** and add all required keys from Section 5:
   - `NODE_ENV=production`
   - `APP_URL=https://um3rmalik.info`
   - `SITE_URL=https://um3rmalik.info`
   - `ALLOWED_ORIGINS=https://um3rmalik.info,https://www.um3rmalik.info`
   - `FORCE_HTTPS=true`
   - `DATABASE_URL` (or `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`)
   - `DB_SSL=false` and `DB_POOL_LIMIT=10`
   - `JWT_SECRET` (your privately generated secret, ≥ 32 chars)
   - Do **not** hardcode `PORT` — Hostinger injects it automatically.
4. Attach **`um3rmalik.info`** and **`www.um3rmalik.info`** with **SSL / HTTPS** enabled.
5. Click **Deploy** and wait for `npm run build:client` → `npm start` to finish.

---

## 7. Post-Deployment Verification Checklist (Do Not Skip)

Run these checks once Hostinger finishes deploying:

- [ ] `https://um3rmalik.info/api/health` returns HTTP `200` with `"status":"ok"`, `"storageMode":"mysql"`, and `"databaseConnected":true`
- [ ] `https://um3rmalik.info/` loads Muhammad Umar's QA Tester portfolio over HTTPS (and `http://` redirects to `https://`)
- [ ] `https://um3rmalik.info/robots.txt` and `https://um3rmalik.info/sitemap.xml` reference `https://um3rmalik.info`
- [ ] Submit a test message in the Contact form → confirm it appears inside **Admin → Inquiries** (and email arrives if SMTP is configured)
- [ ] Sign in at `https://um3rmalik.info/#admin` → refresh page → confirm session persists via `HttpOnly` cookie
- [ ] Update placeholder contact details (`email`, `location`, `linkedinUrl`) in Admin Settings → verify they update on the public site
- [ ] Create, edit, and delete a test Project/Service/Skill/Tool → refresh to confirm persistence in Hostinger MySQL
- [ ] Upload a test image (`png`/`jpg`/`webp`/`gif`) → confirm it renders cleanly
- [ ] Confirm unpublished draft projects do **not** appear in public `/api/projects` or `/api/projects/:slug`
- [ ] Log out → confirm protected admin endpoints return `401`
- [ ] Delete any temporary test inquiry or test items

---

## 8. Troubleshooting

| Symptom | Cause & Fix |
| --- | --- |
| `/api/health` shows `databaseConnected: false` or `503` | Check Hostinger MySQL credentials, host, and privileges in hPanel and restart the app. |
| `Invalid DATABASE_URL format` or `ER_ACCESS_DENIED_ERROR` | URL-encode special characters in the password (`@` → `%40`, `#` → `%23`, `/` → `%2F`, `%` → `%25`) and verify database user permissions. |
| `ECONNREFUSED` or `ENOTFOUND` | Use the exact database hostname shown in your Hostinger hPanel / managed Node.js Web App environment variables. |
| `HANDSHAKE_SSL_ERROR` | Set `DB_SSL=false` for local/same-server Hostinger MySQL or `DB_SSL=true` if TLS is required by your database host. |
| `ERROR: Entry file not found` (`dist-server/server.js`) | Confirm the latest `package.json` (where `build:client` runs `vite build && npm run build:server`) is pushed to GitHub and redeploy. |
| Build fails on `vite` or `nodemailer` Node engine error | Switch the Hostinger Node.js version selector to **Node 22.x (≥ 22.12)** or **Node 20.x (≥ 20.19)** (or build locally and upload `dist/` + `dist-server/server.js`). |
| `403` on Admin POST/PUT/DELETE | Verify `APP_URL`, `SITE_URL`, and `ALLOWED_ORIGINS` include `https://um3rmalik.info` (and `https://www.um3rmalik.info` if accessed with `www`). |
| Uploaded images vanish after redeploy | Configure optional `CLOUDINARY_*` environment variables for persistent cloud storage. |
| Unused `mongoose` dependency | Remains only from the initial template and is unused at runtime; you may safely remove it later with `npm uninstall mongoose`. |
