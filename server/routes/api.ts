import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { db, checkDatabaseHealth, InquiryItem } from '../db.ts';
import {
  generateToken,
  requireAuth,
  optionalAuth,
  setAuthCookie,
  clearAuthCookie,
  AuthenticatedRequest
} from '../auth.ts';
import { processImageUpload, isSafeMediaUrl, isCloudinaryConfigured } from '../media.ts';
import { sendContactNotification } from '../mailer.ts';

const router = Router();

// Async route wrapper so rejected promises pass cleanly to Express error handler
const asyncHandler =
  (fn: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req as AuthenticatedRequest, res, next)).catch(next);
  };

// Lightweight in-memory rate limiter with periodic cleanup
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();
setInterval(() => {
  const cutoff = Date.now() - 10 * 60 * 1000;
  for (const [key, entry] of rateLimitMap.entries()) {
    if (entry.lastReset < cutoff) rateLimitMap.delete(key);
  }
}, 5 * 60 * 1000).unref();

function simpleRateLimit(scope: string, maxRequests = 10, windowMs = 60000) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${scope}:${ip}`;
    const now = Date.now();
    const record = rateLimitMap.get(key) || { count: 0, lastReset: now };

    if (now - record.lastReset > windowMs) {
      record.count = 1;
      record.lastReset = now;
    } else {
      record.count += 1;
    }

    rateLimitMap.set(key, record);

    if (record.count > maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please try again in a minute.' });
      return;
    }
    next();
  };
}

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 120);
}

function normalizeStringArray(input: unknown, delimiter: ',' | '\n' = ','): string[] {
  if (Array.isArray(input)) {
    return input.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof input === 'string') {
    return input
      .split(delimiter)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

function isSafeLink(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('[')) return true; // Editable placeholder like [Your LinkedIn profile]
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ==========================================================================
   HEALTH CHECK
   ========================================================================== */

router.get(
  '/health',
  asyncHandler(async (_req, res) => {
    const dbHealth = await checkDatabaseHealth();
    res.status(dbHealth.ok ? 200 : 503).json({
      status: dbHealth.ok ? 'ok' : 'degraded',
      storageMode: dbHealth.storageMode,
      databaseConnected: dbHealth.ok,
      mediaStorage: isCloudinaryConfigured() ? 'cloudinary' : 'local',
      emailConfigured: Boolean(
        process.env.SMTP_HOST &&
          process.env.SMTP_USER &&
          process.env.SMTP_PASS &&
          process.env.CONTACT_NOTIFICATION_EMAIL
      )
    });
  })
);

/* ==========================================================================
   AUTH ENDPOINTS
   ========================================================================== */

router.get(
  '/auth/setup-status',
  asyncHandler(async (_req, res) => {
    const count = await db.countUsers();
    const needsSetup = count === 0 && !process.env.ADMIN_DEFAULT_PASSWORD;
    res.json({ needsSetup });
  })
);

router.post(
  '/auth/setup',
  simpleRateLimit('auth-setup', 10, 60000),
  asyncHandler(async (req, res) => {
    const existingCount = await db.countUsers();
    if (existingCount > 0 || process.env.ADMIN_DEFAULT_PASSWORD) {
      res.status(403).json({ error: 'Admin account is already configured.' });
      return;
    }

    const { name, email, password } = req.body || {};
    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 10) {
      res.status(400).json({ error: 'Password must be at least 10 characters long.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await db.createAdminUser({
      id: 'user-admin-1',
      email: cleanEmail,
      passwordHash,
      name: typeof name === 'string' && name.trim() ? name.trim().slice(0, 120) : 'Muhammad Umar',
      role: 'admin'
    });

    const token = generateToken(user);
    setAuthCookie(req, res, token);

    res.status(201).json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role }
    });
  })
);

router.post(
  '/auth/login',
  simpleRateLimit('auth-login', 15, 60000),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = await db.findUserByEmail(email.trim());
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = generateToken(user);
    setAuthCookie(req, res, token);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  })
);

router.post('/auth/logout', (req: Request, res: Response) => {
  clearAuthCookie(req, res);
  res.json({ message: 'Signed out successfully.' });
});

router.get(
  '/auth/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    res.json({
      user: {
        id: req.user.id,
        email: req.user.email,
        name: req.user.name,
        role: req.user.role
      }
    });
  })
);

router.put(
  '/auth/profile',
  requireAuth,
  asyncHandler(async (req, res) => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { name, email, currentPassword, newPassword } = req.body || {};
    const updates: { name?: string; email?: string; passwordHash?: string } = {};

    if (typeof name === 'string' && name.trim()) {
      updates.name = name.trim().slice(0, 120);
    }
    if (typeof email === 'string' && email.trim()) {
      const normalized = email.trim().toLowerCase();
      if (!EMAIL_REGEX.test(normalized)) {
        res.status(400).json({ error: 'Please provide a valid email address.' });
        return;
      }
      updates.email = normalized;
    }

    if (newPassword) {
      if (typeof newPassword !== 'string' || typeof currentPassword !== 'string' || !currentPassword) {
        res.status(400).json({ error: 'Current password is required to set a new password.' });
        return;
      }
      const isMatch = await bcrypt.compare(currentPassword, req.user.passwordHash);
      if (!isMatch) {
        res.status(400).json({ error: 'Current password does not match.' });
        return;
      }
      if (newPassword.length < 10) {
        res.status(400).json({ error: 'New password must be at least 10 characters long.' });
        return;
      }
      updates.passwordHash = await bcrypt.hash(newPassword, 12);
    }

    const updated = await db.updateUser(req.user.id, updates);
    if (!updated) {
      res.status(500).json({ error: 'Failed to update profile.' });
      return;
    }

    res.json({
      message: 'Profile updated successfully.',
      user: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        role: updated.role
      }
    });
  })
);

/* ==========================================================================
   PROJECTS
   ========================================================================== */

router.get(
  '/projects',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const isAdmin = Boolean(req.user);
    const { category, search } = req.query;

    let projects = await db.getProjects(isAdmin);

    if (category && category !== 'All') {
      const cat = String(category).toLowerCase();
      projects = projects.filter((p) => p.category.toLowerCase() === cat);
    }

    if (search) {
      const q = String(search).toLowerCase();
      projects = projects.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    }

    res.json({ projects });
  })
);

router.get(
  '/projects/:slug',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { slug } = req.params;
    const project = (await db.getProjectBySlug(slug)) || (await db.getProjectById(slug));

    if (!project || (!project.published && !req.user)) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    res.json({ project });
  })
);

router.post(
  '/projects',
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    if (!body.title || !body.description || typeof body.title !== 'string' || typeof body.description !== 'string') {
      res.status(400).json({ error: 'Title and description are required.' });
      return;
    }

    const mainImage = typeof body.mainImage === 'string' ? body.mainImage.trim() : '';
    const demoUrl = typeof body.demoUrl === 'string' ? body.demoUrl.trim() : '';
    const githubUrl = typeof body.githubUrl === 'string' ? body.githubUrl.trim() : '';

    if (!isSafeMediaUrl(mainImage) || !isSafeLink(demoUrl) || !isSafeLink(githubUrl)) {
      res.status(400).json({ error: 'Invalid image or link URL format.' });
      return;
    }

    const gallery = normalizeStringArray(body.gallery, '\n').filter(isSafeMediaUrl);
    const slugSource = typeof body.slug === 'string' && body.slug.trim() ? body.slug : body.title;
    const generatedSlug = sanitizeSlug(slugSource) || `project-${Date.now()}`;

    const newProject = await db.createProject({
      title: body.title.trim().slice(0, 250),
      slug: generatedSlug,
      category: typeof body.category === 'string' && body.category.trim() ? body.category.trim().slice(0, 100) : 'QA Practice',
      clientType: typeof body.clientType === 'string' && body.clientType.trim() ? body.clientType.trim().slice(0, 120) : 'QA Practice Project',
      description: body.description.trim(),
      technologies: normalizeStringArray(body.technologies, ','),
      mainImage: mainImage || '/assets/qa-exploratory-testing.jpg',
      gallery,
      features: normalizeStringArray(body.features, '\n'),
      challenge: typeof body.challenge === 'string' ? body.challenge.trim() : '',
      solution: typeof body.solution === 'string' ? body.solution.trim() : '',
      results: typeof body.results === 'string' ? body.results.trim() : '',
      demoUrl,
      githubUrl,
      featured: Boolean(body.featured),
      displayOrder: typeof body.displayOrder === 'number' ? body.displayOrder : 99,
      published: body.published !== undefined ? Boolean(body.published) : true,
      deviceType: ['desktop', 'laptop', 'mobile', 'tablet'].includes(body.deviceType) ? body.deviceType : 'laptop',
      showcase3d: body.showcase3d !== undefined ? Boolean(body.showcase3d) : true
    });

    res.status(201).json({ message: 'Project created successfully.', project: newProject });
  })
);

router.put(
  '/projects/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const body = req.body || {};
    const updates: Record<string, any> = {};

    if (typeof body.title === 'string') updates.title = body.title.trim().slice(0, 250);
    if (typeof body.slug === 'string' && body.slug.trim()) updates.slug = sanitizeSlug(body.slug);
    if (typeof body.category === 'string') updates.category = body.category.trim().slice(0, 100);
    if (typeof body.clientType === 'string') updates.clientType = body.clientType.trim().slice(0, 120);
    if (typeof body.description === 'string') updates.description = body.description.trim();
    if (body.technologies !== undefined) updates.technologies = normalizeStringArray(body.technologies, ',');
    if (body.features !== undefined) updates.features = normalizeStringArray(body.features, '\n');
    if (typeof body.challenge === 'string') updates.challenge = body.challenge.trim();
    if (typeof body.solution === 'string') updates.solution = body.solution.trim();
    if (typeof body.results === 'string') updates.results = body.results.trim();
    if (body.featured !== undefined) updates.featured = Boolean(body.featured);
    if (body.published !== undefined) updates.published = Boolean(body.published);
    if (typeof body.displayOrder === 'number' && Number.isFinite(body.displayOrder)) {
      updates.displayOrder = body.displayOrder;
    }
    if (body.showcase3d !== undefined) updates.showcase3d = Boolean(body.showcase3d);
    if (['desktop', 'laptop', 'mobile', 'tablet'].includes(body.deviceType)) {
      updates.deviceType = body.deviceType;
    }

    if (typeof body.mainImage === 'string') {
      const val = body.mainImage.trim();
      if (!isSafeMediaUrl(val)) {
        res.status(400).json({ error: 'Invalid main image URL.' });
        return;
      }
      updates.mainImage = val;
    }
    if (body.gallery !== undefined) {
      updates.gallery = normalizeStringArray(body.gallery, '\n').filter(isSafeMediaUrl);
    }
    if (typeof body.demoUrl === 'string') {
      const val = body.demoUrl.trim();
      if (!isSafeLink(val)) {
        res.status(400).json({ error: 'Invalid demo URL.' });
        return;
      }
      updates.demoUrl = val;
    }
    if (typeof body.githubUrl === 'string') {
      const val = body.githubUrl.trim();
      if (!isSafeLink(val)) {
        res.status(400).json({ error: 'Invalid link URL.' });
        return;
      }
      updates.githubUrl = val;
    }

    const updated = await db.updateProject(id, updates);
    if (!updated) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }

    res.json({ message: 'Project updated successfully.', project: updated });
  })
);

router.delete(
  '/projects/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const deleted = await db.deleteProject(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json({ message: 'Project deleted successfully.' });
  })
);

/* ==========================================================================
   SERVICES
   ========================================================================== */

router.get(
  '/services',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const services = await db.getServices(Boolean(req.user));
    res.json({ services });
  })
);

router.post(
  '/services',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { title, description, icon, technologies, displayOrder, published } = req.body || {};

    if (!title || !description || typeof title !== 'string' || typeof description !== 'string') {
      res.status(400).json({ error: 'Title and description are required.' });
      return;
    }

    const newService = await db.createService({
      title: title.trim().slice(0, 180),
      slug: sanitizeSlug(title) || `service-${Date.now()}`,
      description: description.trim(),
      icon: typeof icon === 'string' && icon.trim() ? icon.trim().slice(0, 60) : 'CheckSquare',
      technologies: normalizeStringArray(technologies, ','),
      displayOrder: typeof displayOrder === 'number' ? displayOrder : 10,
      published: published !== undefined ? Boolean(published) : true
    });

    res.status(201).json({ message: 'Service created successfully.', service: newService });
  })
);

router.put(
  '/services/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const updates: Record<string, any> = {};

    if (typeof body.title === 'string') {
      updates.title = body.title.trim().slice(0, 180);
      if (updates.title && typeof body.slug !== 'string') {
        updates.slug = sanitizeSlug(updates.title);
      }
    }
    if (typeof body.slug === 'string' && body.slug.trim()) updates.slug = sanitizeSlug(body.slug);
    if (typeof body.description === 'string') updates.description = body.description.trim();
    if (typeof body.icon === 'string') updates.icon = body.icon.trim().slice(0, 60);
    if (body.technologies !== undefined) updates.technologies = normalizeStringArray(body.technologies, ',');
    if (typeof body.displayOrder === 'number' && Number.isFinite(body.displayOrder)) {
      updates.displayOrder = body.displayOrder;
    }
    if (body.published !== undefined) updates.published = Boolean(body.published);

    const updated = await db.updateService(req.params.id, updates);
    if (!updated) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ message: 'Service updated successfully.', service: updated });
  })
);

router.delete(
  '/services/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const deleted = await db.deleteService(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Service not found.' });
      return;
    }
    res.json({ message: 'Service deleted successfully.' });
  })
);

/* ==========================================================================
   SKILLS
   ========================================================================== */

router.get(
  '/skills',
  asyncHandler(async (_req, res) => {
    const skills = await db.getSkills();
    res.json({ skills });
  })
);

router.post(
  '/skills',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { name, category, level, displayOrder } = req.body || {};
    if (!name || !category || typeof name !== 'string' || typeof category !== 'string') {
      res.status(400).json({ error: 'Skill name and category are required.' });
      return;
    }

    const newSkill = await db.createSkill({
      name: name.trim().slice(0, 140),
      category: category.trim().slice(0, 80) as any,
      level: typeof level === 'number' ? level : 0,
      displayOrder: typeof displayOrder === 'number' ? displayOrder : 99
    });

    res.status(201).json({ message: 'Skill created successfully.', skill: newSkill });
  })
);

router.put(
  '/skills/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const updates: Record<string, any> = {};
    if (typeof body.name === 'string') updates.name = body.name.trim().slice(0, 140);
    if (typeof body.category === 'string') updates.category = body.category.trim().slice(0, 80);
    if (typeof body.level === 'number' && Number.isFinite(body.level)) updates.level = body.level;
    if (typeof body.displayOrder === 'number' && Number.isFinite(body.displayOrder)) {
      updates.displayOrder = body.displayOrder;
    }

    const updated = await db.updateSkill(req.params.id, updates);
    if (!updated) {
      res.status(404).json({ error: 'Skill not found.' });
      return;
    }
    res.json({ message: 'Skill updated successfully.', skill: updated });
  })
);

router.delete(
  '/skills/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const deleted = await db.deleteSkill(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Skill not found.' });
      return;
    }
    res.json({ message: 'Skill deleted successfully.' });
  })
);

/* ==========================================================================
   TOOLS
   ========================================================================== */

router.get(
  '/tools',
  asyncHandler(async (_req, res) => {
    const tools = await db.getTools();
    res.json({ tools });
  })
);

router.post(
  '/tools',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { name, role, icon, displayOrder } = req.body || {};
    if (!name || typeof name !== 'string' || !name.trim()) {
      res.status(400).json({ error: 'Tool name is required.' });
      return;
    }

    const newTool = await db.createTool({
      name: name.trim().slice(0, 140),
      role: typeof role === 'string' ? role.trim().slice(0, 240) : '',
      icon: typeof icon === 'string' && icon.trim() ? icon.trim().slice(0, 60) : 'Wrench',
      displayOrder: typeof displayOrder === 'number' ? displayOrder : 99
    });

    res.status(201).json({ message: 'Tool created successfully.', tool: newTool });
  })
);

router.put(
  '/tools/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const updates: Record<string, any> = {};
    if (typeof body.name === 'string') updates.name = body.name.trim().slice(0, 140);
    if (typeof body.role === 'string') updates.role = body.role.trim().slice(0, 240);
    if (typeof body.icon === 'string') updates.icon = body.icon.trim().slice(0, 60);
    if (typeof body.displayOrder === 'number' && Number.isFinite(body.displayOrder)) {
      updates.displayOrder = body.displayOrder;
    }

    const updated = await db.updateTool(req.params.id, updates);
    if (!updated) {
      res.status(404).json({ error: 'Tool not found.' });
      return;
    }
    res.json({ message: 'Tool updated successfully.', tool: updated });
  })
);

router.delete(
  '/tools/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const deleted = await db.deleteTool(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Tool not found.' });
      return;
    }
    res.json({ message: 'Tool deleted successfully.' });
  })
);

/* ==========================================================================
   TESTIMONIALS / REFERENCES
   ========================================================================== */

router.get(
  '/testimonials',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const testimonials = await db.getTestimonials(Boolean(req.user));
    res.json({ testimonials });
  })
);

router.post(
  '/testimonials',
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    if (!body.clientName || !body.testimonial || typeof body.clientName !== 'string' || typeof body.testimonial !== 'string') {
      res.status(400).json({ error: 'Name and reference quote are required.' });
      return;
    }
    const avatar = typeof body.avatar === 'string' ? body.avatar.trim() : '';
    if (!isSafeMediaUrl(avatar)) {
      res.status(400).json({ error: 'Invalid avatar URL.' });
      return;
    }

    const newTestimonial = await db.createTestimonial({
      clientName: body.clientName.trim().slice(0, 140),
      position: typeof body.position === 'string' ? body.position.trim().slice(0, 140) : '',
      company: typeof body.company === 'string' ? body.company.trim().slice(0, 140) : '',
      testimonial: body.testimonial.trim(),
      avatar,
      rating: typeof body.rating === 'number' ? Math.min(5, Math.max(1, body.rating)) : 5,
      platform: typeof body.platform === 'string' && body.platform.trim() ? body.platform.trim().slice(0, 80) : 'Direct Reference',
      published: body.published !== undefined ? Boolean(body.published) : true,
      displayOrder: typeof body.displayOrder === 'number' ? body.displayOrder : 99
    });

    res.status(201).json({ message: 'Reference created successfully.', testimonial: newTestimonial });
  })
);

router.put(
  '/testimonials/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const updates: Record<string, any> = {};
    if (typeof body.clientName === 'string') updates.clientName = body.clientName.trim().slice(0, 140);
    if (typeof body.position === 'string') updates.position = body.position.trim().slice(0, 140);
    if (typeof body.company === 'string') updates.company = body.company.trim().slice(0, 140);
    if (typeof body.testimonial === 'string') updates.testimonial = body.testimonial.trim();
    if (typeof body.platform === 'string') updates.platform = body.platform.trim().slice(0, 80);
    if (typeof body.rating === 'number' && Number.isFinite(body.rating)) {
      updates.rating = Math.min(5, Math.max(1, body.rating));
    }
    if (body.published !== undefined) updates.published = Boolean(body.published);
    if (typeof body.displayOrder === 'number' && Number.isFinite(body.displayOrder)) {
      updates.displayOrder = body.displayOrder;
    }
    if (typeof body.avatar === 'string') {
      const val = body.avatar.trim();
      if (!isSafeMediaUrl(val)) {
        res.status(400).json({ error: 'Invalid avatar URL.' });
        return;
      }
      updates.avatar = val;
    }

    const updated = await db.updateTestimonial(req.params.id, updates);
    if (!updated) {
      res.status(404).json({ error: 'Reference not found.' });
      return;
    }
    res.json({ message: 'Reference updated successfully.', testimonial: updated });
  })
);

router.delete(
  '/testimonials/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const deleted = await db.deleteTestimonial(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Reference not found.' });
      return;
    }
    res.json({ message: 'Reference deleted successfully.' });
  })
);

/* ==========================================================================
   SITE SETTINGS & ABOUT
   ========================================================================== */

router.get(
  '/settings',
  asyncHandler(async (_req, res) => {
    const settings = await db.getSettings();
    res.json({ settings });
  })
);

router.put(
  '/settings',
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const updates: Record<string, any> = {};
    const stringFields = [
      'name',
      'title',
      'roleLabel',
      'heroHeadline',
      'heroSubtitle',
      'email',
      'phone',
      'location',
      'seoTitle',
      'seoDescription',
      'availabilityStatus',
      'googleSearchConsole'
    ];
    for (const field of stringFields) {
      if (typeof body[field] === 'string') updates[field] = body[field].trim();
    }

    const urlFields = ['fiverrUrl', 'linkedinUrl', 'githubUrl', 'portraitUrl', 'siteUrl', 'defaultOgImage'];
    for (const field of urlFields) {
      if (typeof body[field] === 'string') {
        const val = body[field].trim();
        if (!isSafeLink(val)) {
          res.status(400).json({ error: `Invalid URL value for ${field}.` });
          return;
        }
        updates[field] = val;
      }
    }

    const numFields = ['completedProjects', 'satisfiedClients', 'yearsExperience', 'countriesServed'];
    for (const field of numFields) {
      if (typeof body[field] === 'number' && Number.isFinite(body[field])) {
        updates[field] = Math.max(0, Math.floor(body[field]));
      }
    }

    const updated = await db.updateSettings(updates);
    res.json({ message: 'Settings updated successfully.', settings: updated });
  })
);

router.get(
  '/about',
  asyncHandler(async (_req, res) => {
    const about = await db.getAbout();
    res.json({ about });
  })
);

router.put(
  '/about',
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const updates: Record<string, any> = {};
    if (typeof body.intro === 'string') updates.intro = body.intro.trim();
    if (typeof body.bio === 'string') updates.bio = body.bio.trim();
    if (body.highlights !== undefined) updates.highlights = normalizeStringArray(body.highlights, '\n');
    if (typeof body.resumeUrl === 'string') {
      const val = body.resumeUrl.trim();
      if (!isSafeLink(val)) {
        res.status(400).json({ error: 'Invalid resume URL.' });
        return;
      }
      updates.resumeUrl = val;
    }

    const updated = await db.updateAbout(updates);
    res.json({ message: 'About information updated successfully.', about: updated });
  })
);

/* ==========================================================================
   MEDIA UPLOADS (Optional Cloudinary + Safe Local Storage Fallback)
   ========================================================================== */

router.post(
  '/upload/portrait',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { image } = req.body || {};
    if (typeof image !== 'string') {
      res.status(400).json({ error: 'Image data or URL is required.' });
      return;
    }

    const finalUrl = await processImageUpload({
      dataOrUrl: image,
      folder: 'portrait',
      baseName: 'profile-portrait',
      maxBytes: 5 * 1024 * 1024
    });

    const updatedSettings = await db.updateSettings({ portraitUrl: finalUrl });

    res.json({
      message: 'Profile portrait updated successfully.',
      portraitUrl: finalUrl,
      settings: updatedSettings
    });
  })
);

router.post(
  '/upload/project-image',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { image, filename } = req.body || {};
    if (typeof image !== 'string' || !image.trim()) {
      res.status(400).json({ error: 'Image data or URL is required.' });
      return;
    }

    const finalUrl = await processImageUpload({
      dataOrUrl: image,
      folder: 'projects',
      baseName: typeof filename === 'string' ? filename : 'project',
      maxBytes: 8 * 1024 * 1024
    });

    res.json({
      message: 'Project image uploaded successfully.',
      imageUrl: finalUrl
    });
  })
);

/* ==========================================================================
   CONTACT INQUIRIES
   ========================================================================== */

router.post(
  '/contact',
  simpleRateLimit('contact', 5, 60000),
  asyncHandler(async (req, res) => {
    const { name, email, company, projectType, budget, timeline, message } = req.body || {};

    if (!name || !email || !message || typeof name !== 'string' || typeof email !== 'string' || typeof message !== 'string') {
      res.status(400).json({ error: 'Name, email, and message are required.' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(cleanEmail)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const cleanMessage = message.trim();
    if (cleanMessage.length < 5 || cleanMessage.length > 5000) {
      res.status(400).json({ error: 'Message must be between 5 and 5,000 characters.' });
      return;
    }

    const inquiry = await db.createInquiry({
      name: name.trim().slice(0, 140),
      email: cleanEmail,
      company: typeof company === 'string' ? company.trim().slice(0, 140) : '',
      projectType: typeof projectType === 'string' && projectType.trim() ? projectType.trim().slice(0, 140) : 'Functional Testing',
      budget: typeof budget === 'string' && budget.trim() ? budget.trim().slice(0, 140) : 'Discussion / Opportunity',
      timeline: typeof timeline === 'string' ? timeline.trim().slice(0, 140) : '',
      message: cleanMessage
    });

    // Send optional SMTP notification without delaying/blocking persistence
    void sendContactNotification({
      id: inquiry.id,
      name: inquiry.name,
      email: inquiry.email,
      company: inquiry.company,
      projectType: inquiry.projectType,
      budget: inquiry.budget,
      timeline: inquiry.timeline,
      message: inquiry.message
    });

    res.status(201).json({
      message: 'Thank you for reaching out! Your message has been received and Muhammad Umar will get back to you soon.',
      inquiryId: inquiry.id
    });
  })
);

router.get(
  '/inquiries',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const inquiries = await db.getInquiries();
    res.json({ inquiries });
  })
);

router.put(
  '/inquiries/:id/status',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { status } = req.body || {};
    const validStatuses: InquiryItem['status'][] = ['New', 'Contacted', 'In Progress', 'Completed', 'Archived'];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }

    const updated = await db.updateInquiryStatus(req.params.id, status);
    if (!updated) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    res.json({ message: 'Status updated successfully.', inquiry: updated });
  })
);

router.delete(
  '/inquiries/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const deleted = await db.deleteInquiry(req.params.id);
    if (!deleted) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    res.json({ message: 'Message deleted successfully.' });
  })
);

/* ==========================================================================
   DASHBOARD METRICS
   ========================================================================== */

router.get(
  '/dashboard/stats',
  requireAuth,
  asyncHandler(async (_req, res) => {
    const summary = await db.getDashboardSummary();
    res.json(summary);
  })
);

export default router;
