export interface Project {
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

export interface Service {
  id: string;
  title: string;
  slug: string;
  description: string;
  icon: string;
  technologies: string[];
  displayOrder: number;
  published: boolean;
}

export interface Skill {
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

export interface Tool {
  id: string;
  name: string;
  role: string;
  icon: string;
  displayOrder: number;
}

export interface Testimonial {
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

export interface Inquiry {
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

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface DashboardStats {
  totalProjects: number;
  publishedProjects: number;
  totalServices: number;
  publishedServices?: number;
  totalSkills: number;
  totalTools: number;
  totalTestimonials: number;
  totalInquiries: number;
  newInquiries: number;
  isMongoConnected: boolean;
  storageMode?: 'mysql' | 'local';
}
