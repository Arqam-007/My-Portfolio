# Hostinger Deployment Guide

**Portfolio:** Muhammad Umar — QA Tester | Software Quality Assurance  
**Stack:** React 19 + Vite 8 frontend (`dist/`) served by an Express 4 + Node.js backend (`dist-server/server.js`) with **Hostinger MySQL / MariaDB** persistence.

---

## 1. Important Architecture Findings

Before deploying, note how this project is actually structured:

- **Full-stack application (not static-only):** Running the public portfolio, Admin Panel (`/#admin`), contact form persistence, authentication, and image uploads requires a **Hostinger plan with Node.js Web Apps support** (e.g. **Business Web Hosting**, **Cloud Hosting**, or a **Hostinger VPS**). Basic PHP-only / static-only plans cannot run `dist-server/server.js`.
- **Previous database vs. new Hostinger database:** Earlier code included `mongoose` in `package.json` but persisted all live records inside `data/db.json` rather than actively reading/writing MongoDB Atlas. The backend now connects directly to **Hostinger MySQL / MariaDB** whenever `DB_HOST`, `DB_NAME`, and `DB_USER` are configured (and automatically falls back to `data/db.json` during local development).
- **No existing records are modified:** `data/db.json` remains intact and is only *read* by the migration script.
- **Optional Cloudinary & SMTP:** Neither Cloudinary nor SMTP was previously wired into the codebase; both are now supported via environment variables. Leaving them blank keeps local disk uploads (`public/assets/`) and database-only inquiry storage working cleanly.

---

## 2. Hosting & Domain Requirements

- **Plan:** Hostinger Node.js-capable hosting (Business / Cloud Node.js Web App) or VPS (Ubuntu + Node.js 20 LTS + Nginx + PM2).
- **Node.js version:** **Node.js 20 LTS** (Node 18 LTS or 22 LTS also works).
- **Database:** Hostinger **MySQL / MariaDB** (MySQL 8.0+ or MariaDB 10.6+).
- **Domain:** Point your custom domain (`[YOUR_DOMAIN]`) and `www.[YOUR_DOMAIN]` to your Hostinger hosting/VPS and enable **Free SSL (HTTPS)**.

---

## 3. Build & Output Structure

Run these commands locally or in your Hostinger build step:

```bash
npm install
npm run build
```

This produces:

- `dist/` — compiled React frontend (`index.html`, JS/CSS bundles, copied `public/` assets)
- `dist-server/server.js` — compiled Express backend ready for production (`node dist-server/server.js`)

Key npm scripts in `package.json`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local development server (`tsx server.ts`) |
| `npm run build` | Builds both `dist/` and `dist-server/server.js` |
| `npm run build:client` | Builds Vite React frontend into `dist/` |
| `npm run build:server` | Bundles Express backend into `dist-server/server.js` via `esbuild` |
| `npm start` | Starts production server (`node dist-server/server.js`) |
| `npm run db:migrate` | Transactional import from `data/db.json` into MySQL/MariaDB |
| `npm run lint` | TypeScript type check (`tsc --noEmit`) |

---

## 4. Create Your Hostinger MySQL / MariaDB Database

1. Open **Hostinger hPanel → Databases → Management**.
2. Create a new database (for example: `u123456_portfolio`), database username, and strong password.
3. Copy these values from hPanel:
   - **DB_HOST** (usually `localhost` or `127.0.0.1` inside Hostinger Node.js hosting; or the remote MySQL host if migrating from your laptop)
   - **DB_PORT** (`3306`)
   - **DB_NAME**
   - **DB_USER**
   - **DB_PASSWORD**

### Database Schema Initialization

You have two options (both are safe and idempotent):

- **Option A (Automatic on first startup):** Simply set `DB_HOST`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` in your production environment variables. When `npm start` boots, `server/db.ts` automatically executes `database/schema.sql` and seeds default `site_settings` and `about_content`.
- **Option B (Manual via phpMyAdmin):** Open **phpMyAdmin** for your database and import `database/schema.sql` first. If you want the sample public QA Tester portfolio content without running the migration script, also import `database/seed.sql`.

---

## 5. Migrate Existing Data from `data/db.json` to Hostinger MySQL

If you already customized services, projects, tools, skills, settings, or inquiries in `data/db.json`:

1. Make sure `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD` point to your Hostinger database (in a temporary local `.env` or shell export).
   - If running from outside Hostinger, enable **Remote MySQL** temporarily in **hPanel → Databases → Remote MySQL** and restrict access to your IP address.
2. Run:
   ```bash
   npm run db:migrate
   ```
3. The script (`database/migrate-from-json.mjs`):
   - Leaves `data/db.json` completely untouched.
   - Runs inside a single database transaction (rolls back on any error).
   - Imports all 9 tables: `admin_users`, `site_settings`, `about_content`, `services`, `skills`, `tools`, `projects`, `testimonials`, and `inquiries`.
   - Prints verified row counts for every table when complete.
4. Remove your temporary remote IP rule from Remote MySQL afterward.

---

## 6. Configure Production Environment Variables

In **Hostinger hPanel → Node.js App → Environment Variables** (or `.env` on a VPS), copy the keys from `.env.example` and fill in your real values. **Never commit `.env` or real passwords to Git.**

Required variables:

```env
NODE_ENV=production
PORT=3000
APP_URL=https://[YOUR_DOMAIN]
SITE_URL=https://[YOUR_DOMAIN]
ALLOWED_ORIGINS=https://www.[YOUR_DOMAIN]
FORCE_HTTPS=true

DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=your_hostinger_db_name
DB_USER=your_hostinger_db_user
DB_PASSWORD=your_strong_db_password
DB_SSL=false
DB_POOL_LIMIT=10

JWT_SECRET=generate_with_crypto_randomBytes_48_hex
```

Generate a strong `JWT_SECRET` locally:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Optional integrations:

- **Initial Admin Account** (only used when the `admin_users` table is empty):
  - `ADMIN_DEFAULT_EMAIL` and `ADMIN_DEFAULT_PASSWORD` (minimum 10 characters), **OR** leave both blank and complete the one-time **Create Your Admin Account** setup screen at `https://[YOUR_DOMAIN]/#admin`.
- **Hostinger SMTP Email Notifications** (sends an alert when a visitor submits the Contact form):
  - `SMTP_HOST=smtp.hostinger.com`
  - `SMTP_PORT=465`
  - `SMTP_SECURE=true`
  - `SMTP_USER=you@[YOUR_DOMAIN]`
  - `SMTP_PASS=your_email_password`
  - `SMTP_FROM=Portfolio <you@[YOUR_DOMAIN]>`
  - `CONTACT_NOTIFICATION_EMAIL=you@[YOUR_DOMAIN]`
- **Cloudinary Media Storage** (recommended if you want uploaded images persisted independently of container restarts):
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
  - Leave blank to store uploaded images on local disk inside `public/assets/` (and mirrored into `dist/assets/`).
- **Frontend API override:**
  - Leave `VITE_API_BASE_URL` blank when frontend and backend are served from the same domain (`https://[YOUR_DOMAIN]`). Only set it if hosting the frontend separately from the Express API.

---

## 7. Deploy to Hostinger

### Option A — Hostinger Node.js Web App (hPanel)

1. Push your clean repository to GitHub/GitLab (verify `.env` and `node_modules` are ignored by `.gitignore`) or upload your project archive (excluding `node_modules/` and `.env`).
2. In **hPanel → Websites → Create/Manage → Node.js**:
   - **Node.js version:** `20.x`
   - **Build command:** `npm run build`
   - **Start command:** `npm start` (runs `node dist-server/server.js`)
   - **Application root:** your project root directory
3. Add all environment variables from Section 6.
4. Click **Build / Deploy** and wait for the app to start.
5. Note: On Hostinger shared Node.js hosting, do not hardcode a custom port that ignores `process.env.PORT` — `server.ts` already reads `process.env.PORT`.

### Option B — Hostinger VPS (Ubuntu + Nginx + PM2)

```bash
# 1. Install dependencies & build
npm ci
npm run build

# 2. Start with PM2
pm2 start dist-server/server.js --name portfolio-qa
pm2 save
pm2 startup
```

Configure Nginx to reverse proxy `https://[YOUR_DOMAIN]` to `http://127.0.0.1:3000`, forwarding:

```nginx
proxy_set_header Host $host;
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $scheme;
```

Obtain SSL with Certbot (`certbot --nginx -d [YOUR_DOMAIN] -d www.[YOUR_DOMAIN]`).

---

## 8. Connect Your Domain & SSL

1. Set your domain's **A record** (`@`) and `www` record in Hostinger DNS Zone Editor to point to your hosting/VPS IP.
2. Enable **Force HTTPS / SSL** in hPanel (and keep `FORCE_HTTPS=true` once the certificate is active).
3. Set `APP_URL=https://[YOUR_DOMAIN]` and `SITE_URL=https://[YOUR_DOMAIN]` so dynamic `/robots.txt` and `/sitemap.xml` use your real live domain.

---

## 9. Set Up & Secure Your Admin Panel Login

No default password is hardcoded anywhere in the frontend or backend.

- **If you migrated `data/db.json`:** Sign in at `https://[YOUR_DOMAIN]/#admin` using your existing admin email and password, then change the password immediately under **Settings / Security**.
- **If starting with a fresh empty database:**
  - Either visit `https://[YOUR_DOMAIN]/#admin` and complete the one-time **Create Your Admin Account** form (permanently locks itself as soon as the first admin is saved),
  - Or set `ADMIN_DEFAULT_EMAIL` and `ADMIN_DEFAULT_PASSWORD` once before first boot, sign in, and remove `ADMIN_DEFAULT_PASSWORD` after changing your password.
- Sessions use **HttpOnly cookies** (with SameSite + CSRF Origin checks) and do not store JWTs in `localStorage`.

---

## 10. Post-Deployment Verification Checklist

Test every item on your live domain:

- [ ] `GET https://[YOUR_DOMAIN]/api/health` returns `"status":"ok"`, `"storageMode":"mysql"`, and `"databaseConnected":true`
- [ ] `https://[YOUR_DOMAIN]/` loads the public Muhammad Umar QA Tester portfolio with correct styling and fonts
- [ ] `https://[YOUR_DOMAIN]/robots.txt` and `https://[YOUR_DOMAIN]/sitemap.xml` list `https://[YOUR_DOMAIN]` (no preview URLs)
- [ ] Submit a test message through the Contact form → confirm it appears in **Admin → Inquiries** (and email arrives if SMTP is configured)
- [ ] Sign in to `https://[YOUR_DOMAIN]/#admin` → refresh page → verify session stays active
- [ ] Create/edit/delete a test Project, Service, Skill, and Tool → reload page to confirm persistence in MySQL
- [ ] Upload a test portrait or project screenshot (`png`/`jpg`/`webp`/`gif`) and confirm it renders properly
- [ ] Save Settings (replace placeholder email/location/LinkedIn with Muhammad Umar's real details) and confirm they update on the public site
- [ ] Verify unpublished draft projects do **not** appear in public `/api/projects` or `/api/projects/:slug`
- [ ] Log out and confirm protected admin routes return `401`
- [ ] Delete your test inquiry and test project/tool records

---

## 11. Media Storage Notes

- If **Cloudinary** variables are set, uploaded portraits and project screenshots are sent over signed HTTPS directly to Cloudinary and persist across redeployments.
- If **Cloudinary** is not set, uploads are saved to `public/assets/` (and copied to `dist/assets/`). On ephemeral/rebuilt deployments, make sure `public/assets/` is preserved as persistent storage or enable Cloudinary.
- Allowed image types: `PNG`, `JPG`, `JPEG`, `WEBP`, `GIF` (SVG uploads are intentionally blocked). Max sizes: `5 MB` for portraits, `8 MB` for project/tool screenshots.

---

## 12. Common Troubleshooting

| Symptom | Cause & Fix |
| --- | --- |
| `/api/health` shows `databaseConnected: false` or `storageMode: "local"` | Verify `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` are set in Hostinger env vars (not just local `.env`) and restart the app. |
| `ECONNREFUSED` when connecting to MySQL | On Hostinger shared Node.js apps use `127.0.0.1` or `localhost` on port `3306`. From your laptop, add your IP under hPanel **Remote MySQL**. |
| Admin login succeeds then logs out on refresh | Ensure HTTPS is active and `APP_URL` / `SITE_URL` match your exact domain (`https://[YOUR_DOMAIN]`). |
| `403` on Admin POST/PUT/DELETE | Add your exact domain (e.g. `https://www.[YOUR_DOMAIN]`) to `ALLOWED_ORIGINS` and verify `APP_URL` matches. |
| Port binding error on Hostinger | Do not override `PORT` with a value your Hostinger plan blocks; leave `PORT` managed by Hostinger or set to the assigned port. |
| Uploaded images disappear after redeploy | Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in env vars. |
| Optional unused dependency note | `mongoose` remains in `package.json` solely from the earlier template and is not required for MySQL operation; you may leave it or remove it later with `npm uninstall mongoose`. |
