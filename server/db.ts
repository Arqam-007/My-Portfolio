import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { initialSeedData } from './seedData.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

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

let dbMemoryState: DbState | null = null;
let isMongoConnected = false;

// Ensure local persistence directory exists
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Load state from file or seed
function loadLocalDb(): DbState {
  ensureDataDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed.projects && parsed.settings) {
        // Merge missing defaults for backward compatibility
        parsed.settings = { ...initialSeedData.settings, ...parsed.settings };
        if (!Array.isArray(parsed.tools) || parsed.tools.length === 0) {
          parsed.tools = initialSeedData.tools;
        }
        parsed.projects = parsed.projects.map((p: any) => {
          if (!p.deviceType) {
            p.deviceType = p.category === 'Mobile' ? 'mobile' : p.category === 'SaaS' ? 'desktop' : 'laptop';
          }
          return p;
        });
        return parsed;
      }
    } catch (err) {
      console.warn('Failed to parse local db.json, re-seeding...', err);
    }
  }

  // Create initial seed state
  const defaultAdminPassword = process.env.ADMIN_DEFAULT_PASSWORD || 'ArqamSecurePassword2026!';
  const defaultAdminEmail = process.env.ADMIN_DEFAULT_EMAIL || 'admin@arqambutt.com';
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(defaultAdminPassword, salt);

  const initialUser: AdminUser = {
    id: 'user-admin-1',
    email: defaultAdminEmail,
    passwordHash,
    name: 'Arqam Butt',
    role: 'admin',
    createdAt: new Date().toISOString()
  };

  const newState: DbState = {
    users: [initialUser],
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
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to db.json:', err);
  }
}

export async function initDatabase() {
  // Try connecting to MongoDB if MONGODB_URI is provided
  const mongoUri = process.env.MONGODB_URI;
  if (mongoUri && mongoUri.startsWith('mongodb')) {
    try {
      // Connect with a 3-second timeout so it doesn't hang if local mongo isn't running
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 3000
      });
      isMongoConnected = true;
      console.log('✅ Connected to MongoDB at:', mongoUri);
    } catch (err: any) {
      console.log('ℹ️ MongoDB connection not available, operating seamlessly with local persistent JSON engine.');
      isMongoConnected = false;
    }
  } else {
    console.log('ℹ️ Operating in resilient standalone persistence mode (data/db.json).');
  }

  dbMemoryState = loadLocalDb();
  return dbMemoryState;
}

export const db = {
  getIsMongoConnected: () => isMongoConnected,

  getState: (): DbState => {
    if (!dbMemoryState) {
      dbMemoryState = loadLocalDb();
    }
    return dbMemoryState;
  },

  saveState: () => {
    if (dbMemoryState) {
      saveLocalDb(dbMemoryState);
    }
  },

  // USERS
  findUserByEmail: (email: string): AdminUser | undefined => {
    const state = db.getState();
    return state.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },

  findUserById: (id: string): AdminUser | undefined => {
    const state = db.getState();
    return state.users.find(u => u.id === id);
  },

  updateUser: (id: string, updates: Partial<AdminUser>): AdminUser | null => {
    const state = db.getState();
    const index = state.users.findIndex(u => u.id === id);
    if (index === -1) return null;
    state.users[index] = { ...state.users[index], ...updates };
    db.saveState();
    return state.users[index];
  },

  // PROJECTS
  getProjects: (includeUnpublished = false): ProjectItem[] => {
    const state = db.getState();
    const list = includeUnpublished ? state.projects : state.projects.filter(p => p.published);
    return [...list].sort((a, b) => a.displayOrder - b.displayOrder);
  },

  getProjectBySlug: (slug: string): ProjectItem | undefined => {
    const state = db.getState();
    return state.projects.find(p => p.slug.toLowerCase() === slug.toLowerCase());
  },

  getProjectById: (id: string): ProjectItem | undefined => {
    const state = db.getState();
    return state.projects.find(p => p.id === id);
  },

  createProject: (data: Omit<ProjectItem, 'id'>): ProjectItem => {
    const state = db.getState();
    const newProject: ProjectItem = {
      ...data,
      id: `proj-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString()
    };
    state.projects.push(newProject);
    db.saveState();
    return newProject;
  },

  updateProject: (id: string, data: Partial<ProjectItem>): ProjectItem | null => {
    const state = db.getState();
    const index = state.projects.findIndex(p => p.id === id);
    if (index === -1) return null;
    state.projects[index] = { ...state.projects[index], ...data };
    db.saveState();
    return state.projects[index];
  },

  deleteProject: (id: string): boolean => {
    const state = db.getState();
    const initialLen = state.projects.length;
    state.projects = state.projects.filter(p => p.id !== id);
    if (state.projects.length !== initialLen) {
      db.saveState();
      return true;
    }
    return false;
  },

  // SERVICES
  getServices: (includeUnpublished = false): ServiceItem[] => {
    const state = db.getState();
    const list = includeUnpublished ? state.services : state.services.filter(s => s.published);
    return [...list].sort((a, b) => a.displayOrder - b.displayOrder);
  },

  createService: (data: Omit<ServiceItem, 'id'>): ServiceItem => {
    const state = db.getState();
    const item: ServiceItem = {
      ...data,
      id: `srv-${Date.now()}`
    };
    state.services.push(item);
    db.saveState();
    return item;
  },

  updateService: (id: string, data: Partial<ServiceItem>): ServiceItem | null => {
    const state = db.getState();
    const index = state.services.findIndex(s => s.id === id);
    if (index === -1) return null;
    state.services[index] = { ...state.services[index], ...data };
    db.saveState();
    return state.services[index];
  },

  deleteService: (id: string): boolean => {
    const state = db.getState();
    const len = state.services.length;
    state.services = state.services.filter(s => s.id !== id);
    if (state.services.length !== len) {
      db.saveState();
      return true;
    }
    return false;
  },

  // SKILLS
  getSkills: (): SkillItem[] => {
    const state = db.getState();
    return [...state.skills].sort((a, b) => a.displayOrder - b.displayOrder);
  },

  createSkill: (data: Omit<SkillItem, 'id'>): SkillItem => {
    const state = db.getState();
    const item: SkillItem = {
      ...data,
      id: `sk-${Date.now()}`
    };
    state.skills.push(item);
    db.saveState();
    return item;
  },

  updateSkill: (id: string, data: Partial<SkillItem>): SkillItem | null => {
    const state = db.getState();
    const index = state.skills.findIndex(s => s.id === id);
    if (index === -1) return null;
    state.skills[index] = { ...state.skills[index], ...data };
    db.saveState();
    return state.skills[index];
  },

  deleteSkill: (id: string): boolean => {
    const state = db.getState();
    const len = state.skills.length;
    state.skills = state.skills.filter(s => s.id !== id);
    if (state.skills.length !== len) {
      db.saveState();
      return true;
    }
    return false;
  },

  // TOOLS
  getTools: (): ToolItem[] => {
    const state = db.getState();
    const list = Array.isArray(state.tools) ? state.tools : [];
    return [...list].sort((a, b) => a.displayOrder - b.displayOrder);
  },

  createTool: (data: Omit<ToolItem, 'id'>): ToolItem => {
    const state = db.getState();
    if (!Array.isArray(state.tools)) state.tools = [];
    const item: ToolItem = {
      ...data,
      id: `tool-${Date.now()}`
    };
    state.tools.push(item);
    db.saveState();
    return item;
  },

  updateTool: (id: string, data: Partial<ToolItem>): ToolItem | null => {
    const state = db.getState();
    if (!Array.isArray(state.tools)) state.tools = [];
    const index = state.tools.findIndex(t => t.id === id);
    if (index === -1) return null;
    state.tools[index] = { ...state.tools[index], ...data };
    db.saveState();
    return state.tools[index];
  },

  deleteTool: (id: string): boolean => {
    const state = db.getState();
    if (!Array.isArray(state.tools)) state.tools = [];
    const len = state.tools.length;
    state.tools = state.tools.filter(t => t.id !== id);
    if (state.tools.length !== len) {
      db.saveState();
      return true;
    }
    return false;
  },

  // TESTIMONIALS
  getTestimonials: (includeUnpublished = false): TestimonialItem[] => {
    const state = db.getState();
    const list = includeUnpublished ? state.testimonials : state.testimonials.filter(t => t.published);
    return [...list].sort((a, b) => a.displayOrder - b.displayOrder);
  },

  createTestimonial: (data: Omit<TestimonialItem, 'id'>): TestimonialItem => {
    const state = db.getState();
    const item: TestimonialItem = {
      ...data,
      id: `test-${Date.now()}`
    };
    state.testimonials.push(item);
    db.saveState();
    return item;
  },

  updateTestimonial: (id: string, data: Partial<TestimonialItem>): TestimonialItem | null => {
    const state = db.getState();
    const index = state.testimonials.findIndex(t => t.id === id);
    if (index === -1) return null;
    state.testimonials[index] = { ...state.testimonials[index], ...data };
    db.saveState();
    return state.testimonials[index];
  },

  deleteTestimonial: (id: string): boolean => {
    const state = db.getState();
    const len = state.testimonials.length;
    state.testimonials = state.testimonials.filter(t => t.id !== id);
    if (state.testimonials.length !== len) {
      db.saveState();
      return true;
    }
    return false;
  },

  // INQUIRIES
  getInquiries: (): InquiryItem[] => {
    const state = db.getState();
    return [...state.inquiries].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  createInquiry: (data: Omit<InquiryItem, 'id' | 'createdAt' | 'status'>): InquiryItem => {
    const state = db.getState();
    const item: InquiryItem = {
      ...data,
      id: `inq-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      status: 'New',
      createdAt: new Date().toISOString()
    };
    state.inquiries.unshift(item);
    db.saveState();
    return item;
  },

  updateInquiryStatus: (id: string, status: InquiryItem['status']): InquiryItem | null => {
    const state = db.getState();
    const index = state.inquiries.findIndex(i => i.id === id);
    if (index === -1) return null;
    state.inquiries[index].status = status;
    db.saveState();
    return state.inquiries[index];
  },

  deleteInquiry: (id: string): boolean => {
    const state = db.getState();
    const len = state.inquiries.length;
    state.inquiries = state.inquiries.filter(i => i.id !== id);
    if (state.inquiries.length !== len) {
      db.saveState();
      return true;
    }
    return false;
  },

  // SETTINGS & ABOUT
  getSettings: (): SiteSettings => {
    return db.getState().settings;
  },

  updateSettings: (data: Partial<SiteSettings>): SiteSettings => {
    const state = db.getState();
    state.settings = { ...state.settings, ...data };
    db.saveState();
    return state.settings;
  },

  getAbout: (): AboutData => {
    return db.getState().about;
  },

  updateAbout: (data: Partial<AboutData>): AboutData => {
    const state = db.getState();
    state.about = { ...state.about, ...data };
    db.saveState();
    return state.about;
  }
};
