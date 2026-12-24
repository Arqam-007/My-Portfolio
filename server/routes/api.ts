import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from '../db.ts';
import { generateToken, requireAuth, optionalAuth, AuthenticatedRequest } from '../auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// Rate limiting map for contact and login endpoints
const rateLimitMap = new Map<string, { count: number; lastReset: number }>();
function simpleRateLimit(maxRequests = 10, windowMs = 60000) {
  return (req: Request, res: Response, next: () => void) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const record = rateLimitMap.get(ip) || { count: 0, lastReset: now };

    if (now - record.lastReset > windowMs) {
      record.count = 1;
      record.lastReset = now;
    } else {
      record.count += 1;
    }

    rateLimitMap.set(ip, record);

    if (record.count > maxRequests) {
      res.status(429).json({ error: 'Too many requests. Please try again in a minute.' });
      return;
    }
    next();
  };
}

/* ==========================================================================
   AUTH ENDPOINTS
   ========================================================================== */

router.post('/auth/login', simpleRateLimit(15, 60000), (req: Request, res: Response) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required' });
    return;
  }

  const user = db.findUserByEmail(email.trim());
  if (!user) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const isMatch = bcrypt.compareSync(password, user.passwordHash);
  if (!isMatch) {
    res.status(401).json({ error: 'Invalid email or password' });
    return;
  }

  const token = generateToken(user);

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }
  });
});

router.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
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
});

router.put('/auth/profile', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const { name, email, currentPassword, newPassword } = req.body || {};
  const updates: any = {};

  if (name) updates.name = name.trim();
  if (email) updates.email = email.trim().toLowerCase();

  if (newPassword) {
    if (!currentPassword) {
      res.status(400).json({ error: 'Current password is required to set a new password' });
      return;
    }
    const isMatch = bcrypt.compareSync(currentPassword, req.user.passwordHash);
    if (!isMatch) {
      res.status(400).json({ error: 'Current password does not match' });
      return;
    }
    if (newPassword.length < 6) {
      res.status(400).json({ error: 'New password must be at least 6 characters' });
      return;
    }
    const salt = bcrypt.genSaltSync(10);
    updates.passwordHash = bcrypt.hashSync(newPassword, salt);
  }

  const updated = db.updateUser(req.user.id, updates);
  if (!updated) {
    res.status(500).json({ error: 'Failed to update profile' });
    return;
  }

  res.json({
    message: 'Profile updated successfully',
    user: {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role
    }
  });
});

/* ==========================================================================
   PROJECTS
   ========================================================================== */

router.get('/projects', optionalAuth, (req: AuthenticatedRequest, res: Response) => {
  const isAdmin = !!req.user;
  const { category, search, all } = req.query;

  let projects = db.getProjects(isAdmin || all === 'true');

  if (category && category !== 'All') {
    projects = projects.filter(
      p => p.category.toLowerCase() === String(category).toLowerCase()
    );
  }

  if (search) {
    const q = String(search).toLowerCase();
    projects = projects.filter(
      p =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.technologies.some(t => t.toLowerCase().includes(q))
    );
  }

  res.json({ projects });
});

router.get('/projects/:slug', (req: Request, res: Response) => {
  const { slug } = req.params;
  const project = db.getProjectBySlug(slug) || db.getProjectById(slug);

  if (!project) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }

  res.json({ project });
});

router.post('/projects', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const {
    title,
    slug,
    category,
    clientType,
    description,
    technologies,
    mainImage,
    gallery,
    features,
    challenge,
    solution,
    results,
    demoUrl,
    githubUrl,
    featured,
    displayOrder,
    published,
    deviceType,
    showcase3d
  } = req.body || {};

  if (!title || !description) {
    res.status(400).json({ error: 'Title and description are required' });
    return;
  }

  const generatedSlug = slug
    ? slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    : title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const newProject = db.createProject({
    title,
    slug: generatedSlug,
    category: category || 'QA Practice',
    clientType: clientType || 'QA Practice Project',
    description,
    technologies: Array.isArray(technologies) ? technologies : (typeof technologies === 'string' ? technologies.split(',').map(s => s.trim()) : []),
    mainImage: mainImage || '/assets/qa-exploratory-testing.jpg',
    gallery: Array.isArray(gallery) ? gallery : [],
    features: Array.isArray(features) ? features : (typeof features === 'string' ? features.split('\n').filter(Boolean) : []),
    challenge: challenge || '',
    solution: solution || '',
    results: results || '',
    demoUrl: demoUrl || '',
    githubUrl: githubUrl || '',
    featured: !!featured,
    displayOrder: typeof displayOrder === 'number' ? displayOrder : 99,
    published: published !== undefined ? !!published : true,
    deviceType: deviceType || (category === 'Mobile' ? 'mobile' : category === 'SaaS' ? 'desktop' : 'laptop'),
    showcase3d: showcase3d !== undefined ? !!showcase3d : true
  });

  res.status(201).json({ message: 'Project created successfully', project: newProject });
});

router.put('/projects/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const body = req.body || {};

  if (body.slug) {
    body.slug = body.slug.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  if (typeof body.technologies === 'string') {
    body.technologies = body.technologies.split(',').map((s: string) => s.trim());
  }
  if (typeof body.features === 'string') {
    body.features = body.features.split('\n').map((s: string) => s.trim()).filter(Boolean);
  }

  const updated = db.updateProject(id, body);
  if (!updated) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }

  res.json({ message: 'Project updated successfully', project: updated });
});

router.delete('/projects/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const deleted = db.deleteProject(id);
  if (!deleted) {
    res.status(404).json({ error: 'Project not found' });
    return;
  }

  res.json({ message: 'Project deleted successfully' });
});

/* ==========================================================================
   SERVICES
   ========================================================================== */

router.get('/services', optionalAuth, (req: AuthenticatedRequest, res: Response) => {
  const isAdmin = !!req.user;
  const services = db.getServices(isAdmin);
  res.json({ services });
});

router.post('/services', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { title, description, icon, technologies, displayOrder, published } = req.body || {};

  if (!title || !description) {
    res.status(400).json({ error: 'Title and description are required' });
    return;
  }

  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const newService = db.createService({
    title,
    slug,
    description,
    icon: icon || 'Code2',
    technologies: Array.isArray(technologies) ? technologies : (typeof technologies === 'string' ? technologies.split(',').map(s => s.trim()) : []),
    displayOrder: typeof displayOrder === 'number' ? displayOrder : 10,
    published: published !== undefined ? !!published : true
  });

  res.status(201).json({ message: 'Service created successfully', service: newService });
});

router.put('/services/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const body = req.body || {};

  if (typeof body.technologies === 'string') {
    body.technologies = body.technologies.split(',').map((s: string) => s.trim());
  }

  const updated = db.updateService(id, body);
  if (!updated) {
    res.status(404).json({ error: 'Service not found' });
    return;
  }

  res.json({ message: 'Service updated successfully', service: updated });
});

router.delete('/services/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const deleted = db.deleteService(id);
  if (!deleted) {
    res.status(404).json({ error: 'Service not found' });
    return;
  }

  res.json({ message: 'Service deleted successfully' });
});

/* ==========================================================================
   SKILLS
   ========================================================================== */

router.get('/skills', (_req: Request, res: Response) => {
  const skills = db.getSkills();
  res.json({ skills });
});

router.post('/skills', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { name, category, level, displayOrder } = req.body || {};
  if (!name || !category) {
    res.status(400).json({ error: 'Skill name and category are required' });
    return;
  }

  const newSkill = db.createSkill({
    name,
    category: category || 'Other',
    level: typeof level === 'number' ? level : 85,
    displayOrder: typeof displayOrder === 'number' ? displayOrder : 99
  });

  res.status(201).json({ message: 'Skill created successfully', skill: newSkill });
});

router.put('/skills/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const updated = db.updateSkill(id, req.body || {});
  if (!updated) {
    res.status(404).json({ error: 'Skill not found' });
    return;
  }

  res.json({ message: 'Skill updated successfully', skill: updated });
});

router.delete('/skills/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const deleted = db.deleteSkill(id);
  if (!deleted) {
    res.status(404).json({ error: 'Skill not found' });
    return;
  }

  res.json({ message: 'Skill deleted successfully' });
});

/* ==========================================================================
   TOOLS
   ========================================================================== */

router.get('/tools', (_req: Request, res: Response) => {
  const tools = db.getTools();
  res.json({ tools });
});

router.post('/tools', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { name, role, icon, displayOrder } = req.body || {};
  if (!name || !String(name).trim()) {
    res.status(400).json({ error: 'Tool name is required' });
    return;
  }

  const newTool = db.createTool({
    name: String(name).trim(),
    role: role ? String(role).trim() : '',
    icon: icon ? String(icon).trim() : 'Wrench',
    displayOrder: typeof displayOrder === 'number' ? displayOrder : 99
  });

  res.status(201).json({ message: 'Tool created successfully', tool: newTool });
});

router.put('/tools/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const updated = db.updateTool(id, req.body || {});
  if (!updated) {
    res.status(404).json({ error: 'Tool not found' });
    return;
  }

  res.json({ message: 'Tool updated successfully', tool: updated });
});

router.delete('/tools/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const deleted = db.deleteTool(id);
  if (!deleted) {
    res.status(404).json({ error: 'Tool not found' });
    return;
  }

  res.json({ message: 'Tool deleted successfully' });
});

/* ==========================================================================
   TESTIMONIALS
   ========================================================================== */

router.get('/testimonials', optionalAuth, (req: AuthenticatedRequest, res: Response) => {
  const isAdmin = !!req.user;
  const testimonials = db.getTestimonials(isAdmin);
  res.json({ testimonials });
});

router.post('/testimonials', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { clientName, position, company, testimonial, avatar, rating, platform, published, displayOrder } = req.body || {};

  if (!clientName || !testimonial) {
    res.status(400).json({ error: 'Client name and testimonial are required' });
    return;
  }

  const newTestimonial = db.createTestimonial({
    clientName,
    position: position || 'Client',
    company: company || '',
    testimonial,
    avatar: avatar || '',
    rating: typeof rating === 'number' ? rating : 5,
    platform: platform || 'Direct Reference',
    published: published !== undefined ? !!published : true,
    displayOrder: typeof displayOrder === 'number' ? displayOrder : 99
  });

  res.status(201).json({ message: 'Testimonial created successfully', testimonial: newTestimonial });
});

router.put('/testimonials/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const updated = db.updateTestimonial(id, req.body || {});
  if (!updated) {
    res.status(404).json({ error: 'Testimonial not found' });
    return;
  }

  res.json({ message: 'Testimonial updated successfully', testimonial: updated });
});

router.delete('/testimonials/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const deleted = db.deleteTestimonial(id);
  if (!deleted) {
    res.status(404).json({ error: 'Testimonial not found' });
    return;
  }

  res.json({ message: 'Testimonial deleted successfully' });
});

/* ==========================================================================
   SITE SETTINGS & ABOUT
   ========================================================================== */

router.get('/settings', (_req: Request, res: Response) => {
  const settings = db.getSettings();
  res.json({ settings });
});

router.put('/settings', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const updated = db.updateSettings(req.body || {});
  res.json({ message: 'Settings updated successfully', settings: updated });
});

router.get('/about', (_req: Request, res: Response) => {
  const about = db.getAbout();
  res.json({ about });
});

router.put('/about', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const updated = db.updateAbout(req.body || {});
  res.json({ message: 'About information updated successfully', about: updated });
});

router.post('/upload/portrait', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { image } = req.body || {};
    if (!image || typeof image !== 'string') {
      res.status(400).json({ error: 'Image data or URL is required' });
      return;
    }

    let finalUrl = image;

    if (image.startsWith('data:image/')) {
      const matches = image.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
      if (!matches) {
        res.status(400).json({ error: 'Invalid base64 image data' });
        return;
      }

      const extension = matches[1].replace('jpeg', 'jpg');
      const base64Data = matches[2];
      const buffer = Buffer.from(base64Data, 'base64');

      const publicAssetsDir = path.resolve(__dirname, '../../public/assets');
      if (!fs.existsSync(publicAssetsDir)) {
        fs.mkdirSync(publicAssetsDir, { recursive: true });
      }

      // Save main official portrait file
      const portraitPathPng = path.join(publicAssetsDir, 'profile-portrait.png');
      const portraitPathJpg = path.join(publicAssetsDir, 'profile-portrait.jpg');
      fs.writeFileSync(portraitPathPng, buffer);
      fs.writeFileSync(portraitPathJpg, buffer);

      // Also save timestamped version for cache-busting
      const timestamp = Date.now();
      const customFilename = `portrait-updated-${timestamp}.${extension === 'png' ? 'png' : 'jpg'}`;
      fs.writeFileSync(path.join(publicAssetsDir, customFilename), buffer);

      // Mirror to dist/assets if built
      const distAssetsDir = path.resolve(__dirname, '../../dist/assets');
      if (fs.existsSync(distAssetsDir)) {
        fs.writeFileSync(path.join(distAssetsDir, 'profile-portrait.png'), buffer);
        fs.writeFileSync(path.join(distAssetsDir, 'profile-portrait.jpg'), buffer);
        fs.writeFileSync(path.join(distAssetsDir, customFilename), buffer);
      }

      finalUrl = `/assets/${customFilename}`;
    }

    const updatedSettings = db.updateSettings({ portraitUrl: finalUrl });

    res.json({
      message: 'Profile portrait image updated successfully!',
      portraitUrl: finalUrl,
      settings: updatedSettings
    });
  } catch (err: any) {
    console.error('Error uploading portrait:', err);
    res.status(500).json({ error: err.message || 'Failed to process portrait image upload' });
  }
});

router.post('/upload/project-image', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { image, filename } = req.body || {};
    if (!image || typeof image !== 'string') {
      res.status(400).json({ error: 'Image data or URL is required' });
      return;
    }

    let finalUrl = image;

    if (image.startsWith('data:image/')) {
      const matches = image.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
      if (!matches) {
        res.status(400).json({ error: 'Invalid base64 image data' });
        return;
      }

      const extension = matches[1].replace('jpeg', 'jpg');
      const base64Data = matches[2];
      const buffer = Buffer.from(base64Data, 'base64');

      const projectsAssetsDir = path.resolve(__dirname, '../../public/assets/projects');
      if (!fs.existsSync(projectsAssetsDir)) {
        fs.mkdirSync(projectsAssetsDir, { recursive: true });
      }

      const safeBaseName = filename
        ? filename.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase().slice(0, 30)
        : 'project';
      const timestamp = Date.now();
      const generatedFilename = `${safeBaseName}-${timestamp}.${extension === 'png' ? 'png' : 'jpg'}`;
      fs.writeFileSync(path.join(projectsAssetsDir, generatedFilename), buffer);

      // Also mirror to dist/assets/projects if built
      const distProjectsDir = path.resolve(__dirname, '../../dist/assets/projects');
      try {
        if (!fs.existsSync(distProjectsDir)) {
          fs.mkdirSync(distProjectsDir, { recursive: true });
        }
        fs.writeFileSync(path.join(distProjectsDir, generatedFilename), buffer);
      } catch {
        // If dist folder doesn't exist yet, ignore
      }

      finalUrl = `/assets/projects/${generatedFilename}`;
    }

    res.json({
      message: 'Project image uploaded successfully!',
      imageUrl: finalUrl
    });
  } catch (err: any) {
    console.error('Error uploading project image:', err);
    res.status(500).json({ error: err.message || 'Failed to process project image upload' });
  }
});

/* ==========================================================================
   CONTACT INQUIRIES
   ========================================================================== */

router.post('/contact', simpleRateLimit(5, 60000), (req: Request, res: Response) => {
  const { name, email, company, projectType, budget, timeline, message } = req.body || {};

  if (!name || !email || !message) {
    res.status(400).json({ error: 'Name, email, and message are required.' });
    return;
  }

  // Basic email pattern validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }

  const inquiry = db.createInquiry({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    company: company ? company.trim() : '',
    projectType: projectType || 'Functional Testing',
    budget: budget || 'Discussion / Opportunity',
    timeline: timeline ? timeline.trim() : '',
    message: message.trim()
  });

  res.status(201).json({
    message: 'Thank you for reaching out! Your message has been received and Muhammad Umar will get back to you soon.',
    inquiryId: inquiry.id
  });
});

router.get('/inquiries', requireAuth, (_req: AuthenticatedRequest, res: Response) => {
  const inquiries = db.getInquiries();
  res.json({ inquiries });
});

router.put('/inquiries/:id/status', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status } = req.body || {};

  const validStatuses = ['New', 'Contacted', 'In Progress', 'Completed', 'Archived'];
  if (!validStatuses.includes(status)) {
    res.status(400).json({ error: 'Invalid status' });
    return;
  }

  const updated = db.updateInquiryStatus(id, status);
  if (!updated) {
    res.status(404).json({ error: 'Inquiry not found' });
    return;
  }

  res.json({ message: 'Inquiry status updated successfully', inquiry: updated });
});

router.delete('/inquiries/:id', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const deleted = db.deleteInquiry(id);
  if (!deleted) {
    res.status(404).json({ error: 'Inquiry not found' });
    return;
  }

  res.json({ message: 'Inquiry deleted successfully' });
});

/* ==========================================================================
   DASHBOARD METRICS
   ========================================================================== */

router.get('/dashboard/stats', requireAuth, (_req: AuthenticatedRequest, res: Response) => {
  const state = db.getState();
  const inquiries = state.inquiries || [];
  const newInquiries = inquiries.filter(i => i.status === 'New').length;

  res.json({
    stats: {
      totalProjects: state.projects.length,
      publishedProjects: state.projects.filter(p => p.published).length,
      totalServices: state.services.length,
      publishedServices: state.services.filter(s => s.published).length,
      totalSkills: state.skills.length,
      totalTools: Array.isArray(state.tools) ? state.tools.length : 0,
      totalTestimonials: state.testimonials.length,
      totalInquiries: inquiries.length,
      newInquiries,
      isMongoConnected: db.getIsMongoConnected()
    },
    recentInquiries: inquiries.slice(0, 5),
    recentProjects: state.projects.slice(0, 5)
  });
});

export default router;
