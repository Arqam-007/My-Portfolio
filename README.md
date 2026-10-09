# Arqam Butt — Senior Software Engineer Portfolio & CMS

A modern personal portfolio and content management system engineered for **Arqam Butt**, Software Engineer. Built to attract international clients, showcase high-scale engineering projects, and provide a full-stack REST API administration system.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Three.js, Lucide Icons, Framer Motion
- **3D Graphics**: Interactive WebGL particle mesh and floating core structures responding to pointer and scroll
- **Backend**: Node.js, Express.js REST API
- **Database**: MongoDB via Mongoose with resilient fallback persistence engine (`data/db.json`)
- **Authentication**: JWT (JSON Web Tokens) with bcrypt password hashing
- **Hosting & Bundling**: Vite, tsx

---

## 🚀 Quick Start & Development

### 1. Prerequisites
- Node.js (v18+)
- (Optional) Local MongoDB or MongoDB Atlas URI

### 2. Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Configure your variables:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/arqam_portfolio
JWT_SECRET=your_secure_jwt_secret_key_here
ADMIN_DEFAULT_EMAIL=admin@arqambutt.com
ADMIN_DEFAULT_PASSWORD=ArqamSecurePassword2026!
```

*Note: If `MONGODB_URI` is not set or cannot be reached, the server runs seamlessly using the built-in local JSON persistence engine at `data/db.json` with auto-seeded demo data.*

### 3. Run Development Server
```bash
npm run dev
```
The server will boot on `http://localhost:3000` running Express with Vite dev middleware.

### 4. Production Build
```bash
npm run build
npm start
```

---

## 🔐 Admin Panel Access

1. Navigate to `http://localhost:3000/#admin` or click the **Admin Console** icon in the navbar or footer.
2. Sign in using the credentials:
   - **Email**: `admin@arqambutt.com`
   - **Password**: `ArqamSecurePassword2026!`
   *(You can also use the one-click "Fill Default Admin Credentials" button on the login screen).*

### Admin CMS Modules:
- **Dashboard**: High-level telemetry, total project counts, pending inquiries, storage engine status.
- **Projects**: Full CRUD — titles, slugs, client categories, feature lists, challenges, solutions, results, media links, and publish/featured toggles.
- **Services**: Full CRUD — edit core capabilities, icon types, and technology tags.
- **Skills**: Add or modify technical competencies across Frontend, Mobile, Backend, Database, DevOps, and Other categories.
- **Testimonials**: Add and manage verified client reviews and ratings.
- **About & Bio**: Update personal bio, narrative, highlights, and resume download link.
- **Site Settings**: Customize hero headline, subtitles, Fiverr profile URL, social links, stats, and SEO meta tags without editing code.
- **Client Inquiries**: Review submissions from the contact form, update workflow statuses (`New`, `Contacted`, `In Progress`, `Completed`, `Archived`), and reply via direct email.

---

## 📡 REST API Endpoints

### Public Endpoints
- `GET /api/projects` — Retrieve published projects (supports `?category=...&search=...`)
- `GET /api/projects/:slug` — Retrieve single project by slug
- `GET /api/services` — Retrieve published services
- `GET /api/skills` — Retrieve skill matrix
- `GET /api/testimonials` — Retrieve published client reviews
- `GET /api/settings` — Retrieve global site settings and hero copy
- `GET /api/about` — Retrieve about information
- `POST /api/contact` — Submit client inquiry (rate-limited, input-validated)

### Protected Admin Endpoints (Require Bearer Token)
- `POST /api/auth/login` — Authenticate and generate JWT
- `GET /api/auth/me` — Verify authenticated admin session
- `PUT /api/auth/profile` — Update admin credentials
- `GET /api/dashboard/stats` — Metrics overview
- `POST /api/projects` — Create project
- `PUT /api/projects/:id` — Update project
- `DELETE /api/projects/:id` — Delete project
- `POST /api/services`, `PUT /api/services/:id`, `DELETE /api/services/:id`
- `POST /api/skills`, `PUT /api/skills/:id`, `DELETE /api/skills/:id`
- `POST /api/testimonials`, `PUT /api/testimonials/:id`, `DELETE /api/testimonials/:id`
- `PUT /api/settings` — Update global settings
- `PUT /api/about` — Update biography
- `GET /api/inquiries` — List inquiries
- `PUT /api/inquiries/:id/status` — Update inquiry status
- `DELETE /api/inquiries/:id` — Delete inquiry

---

## 📱 Performance & Accessibility

- **Responsive**: Tailored layouts across mobile, tablet, and desktop viewports.
- **Reduced Motion**: Respects `prefers-reduced-motion` and scales down particle counts on mobile devices.
- **SEO & OpenGraph**: Configured with OpenGraph cards, Twitter cards, semantic landmarks, and Schema.org `Person` JSON-LD structured data.
