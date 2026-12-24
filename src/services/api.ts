import {
  Project,
  Service,
  Skill,
  Tool,
  Testimonial,
  Inquiry,
  SiteSettings,
  AboutData,
  AdminUser,
  DashboardStats
} from '../types/index.ts';

// Keep Bearer token strictly in memory (persistent sessions use server HttpOnly cookie)
let memoryToken: string | null = null;
let memoryUser: AdminUser | null = null;

export const authStorage = {
  getToken: (): string | null => memoryToken,
  setToken: (token: string) => {
    memoryToken = token;
  },
  getUser: (): AdminUser | null => memoryUser,
  setUser: (user: AdminUser) => {
    memoryUser = user;
  },
  clear: () => {
    memoryToken = null;
    memoryUser = null;
  }
};

// Optional external API base URL (defaults to same-origin /api)
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...(options.headers as Record<string, string>)
  };

  if (memoryToken) {
    headers['Authorization'] = `Bearer ${memoryToken}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      credentials: 'include',
      headers
    });
  } catch (netErr: any) {
    throw new Error(netErr?.message || 'Network request failed. Please check your connection.');
  }

  let data: any = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.error || `Request failed with status ${response.status}`);
  }

  return data;
}

export const api = {
  // AUTH
  getSetupStatus: async () => {
    return request<{ needsSetup: boolean }>('/auth/setup-status');
  },

  setupAdmin: async (name: string, email: string, password: string) => {
    const res = await request<{ token: string; user: AdminUser }>('/auth/setup', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    authStorage.setToken(res.token);
    authStorage.setUser(res.user);
    return res;
  },

  login: async (email: string, password: string) => {
    const res = await request<{ token: string; user: AdminUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    authStorage.setToken(res.token);
    authStorage.setUser(res.user);
    return res;
  },

  getCurrentUser: async () => {
    const res = await request<{ user: AdminUser }>('/auth/me');
    if (res.user) {
      authStorage.setUser(res.user);
    }
    return res;
  },

  logout: async () => {
    try {
      await request<{ message: string }>('/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session state even if network request fails
    } finally {
      authStorage.clear();
    }
  },

  updateProfile: async (data: {
    name?: string;
    email?: string;
    currentPassword?: string;
    newPassword?: string;
  }) => {
    return request<{ message: string; user: AdminUser }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  // PROJECTS
  getProjects: async (category?: string, search?: string) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    const q = params.toString() ? `?${params.toString()}` : '';
    return request<{ projects: Project[] }>(`/projects${q}`);
  },

  getProjectBySlug: async (slug: string) => {
    return request<{ project: Project }>(`/projects/${slug}`);
  },

  createProject: async (project: Partial<Project>) => {
    return request<{ message: string; project: Project }>('/projects', {
      method: 'POST',
      body: JSON.stringify(project)
    });
  },

  updateProject: async (id: string, project: Partial<Project>) => {
    return request<{ message: string; project: Project }>(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(project)
    });
  },

  deleteProject: async (id: string) => {
    return request<{ message: string }>(`/projects/${id}`, {
      method: 'DELETE'
    });
  },

  // SERVICES
  getServices: async () => {
    return request<{ services: Service[] }>('/services');
  },

  createService: async (service: Partial<Service>) => {
    return request<{ message: string; service: Service }>('/services', {
      method: 'POST',
      body: JSON.stringify(service)
    });
  },

  updateService: async (id: string, service: Partial<Service>) => {
    return request<{ message: string; service: Service }>(`/services/${id}`, {
      method: 'PUT',
      body: JSON.stringify(service)
    });
  },

  deleteService: async (id: string) => {
    return request<{ message: string }>(`/services/${id}`, {
      method: 'DELETE'
    });
  },

  // SKILLS
  getSkills: async () => {
    return request<{ skills: Skill[] }>('/skills');
  },

  createSkill: async (skill: Partial<Skill>) => {
    return request<{ message: string; skill: Skill }>('/skills', {
      method: 'POST',
      body: JSON.stringify(skill)
    });
  },

  updateSkill: async (id: string, skill: Partial<Skill>) => {
    return request<{ message: string; skill: Skill }>(`/skills/${id}`, {
      method: 'PUT',
      body: JSON.stringify(skill)
    });
  },

  deleteSkill: async (id: string) => {
    return request<{ message: string }>(`/skills/${id}`, {
      method: 'DELETE'
    });
  },

  // TOOLS
  getTools: async () => {
    return request<{ tools: Tool[] }>('/tools');
  },

  createTool: async (tool: Partial<Tool>) => {
    return request<{ message: string; tool: Tool }>('/tools', {
      method: 'POST',
      body: JSON.stringify(tool)
    });
  },

  updateTool: async (id: string, tool: Partial<Tool>) => {
    return request<{ message: string; tool: Tool }>(`/tools/${id}`, {
      method: 'PUT',
      body: JSON.stringify(tool)
    });
  },

  deleteTool: async (id: string) => {
    return request<{ message: string }>(`/tools/${id}`, {
      method: 'DELETE'
    });
  },

  // TESTIMONIALS / REFERENCES
  getTestimonials: async () => {
    return request<{ testimonials: Testimonial[] }>('/testimonials');
  },

  createTestimonial: async (testimonial: Partial<Testimonial>) => {
    return request<{ message: string; testimonial: Testimonial }>('/testimonials', {
      method: 'POST',
      body: JSON.stringify(testimonial)
    });
  },

  updateTestimonial: async (id: string, testimonial: Partial<Testimonial>) => {
    return request<{ message: string; testimonial: Testimonial }>(`/testimonials/${id}`, {
      method: 'PUT',
      body: JSON.stringify(testimonial)
    });
  },

  deleteTestimonial: async (id: string) => {
    return request<{ message: string }>(`/testimonials/${id}`, {
      method: 'DELETE'
    });
  },

  // SETTINGS & ABOUT
  getSettings: async () => {
    return request<{ settings: SiteSettings }>('/settings');
  },

  updateSettings: async (settings: Partial<SiteSettings>) => {
    return request<{ message: string; settings: SiteSettings }>('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings)
    });
  },

  uploadPortrait: async (image: string) => {
    return request<{ message: string; portraitUrl: string; settings: SiteSettings }>(
      '/upload/portrait',
      {
        method: 'POST',
        body: JSON.stringify({ image })
      }
    );
  },

  uploadProjectImage: async (image: string, filename?: string) => {
    return request<{ message: string; imageUrl: string }>('/upload/project-image', {
      method: 'POST',
      body: JSON.stringify({ image, filename })
    });
  },

  getAbout: async () => {
    return request<{ about: AboutData }>('/about');
  },

  updateAbout: async (about: Partial<AboutData>) => {
    return request<{ message: string; about: AboutData }>('/about', {
      method: 'PUT',
      body: JSON.stringify(about)
    });
  },

  // CONTACT & INQUIRIES
  submitContact: async (data: {
    name: string;
    email: string;
    company?: string;
    projectType: string;
    budget: string;
    message: string;
  }) => {
    return request<{ message: string; inquiryId: string }>('/contact', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  getInquiries: async () => {
    return request<{ inquiries: Inquiry[] }>('/inquiries');
  },

  updateInquiryStatus: async (id: string, status: Inquiry['status']) => {
    return request<{ message: string; inquiry: Inquiry }>(`/inquiries/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
  },

  deleteInquiry: async (id: string) => {
    return request<{ message: string }>(`/inquiries/${id}`, {
      method: 'DELETE'
    });
  },

  // DASHBOARD
  getDashboardStats: async () => {
    return request<{
      stats: DashboardStats;
      recentInquiries: Inquiry[];
      recentProjects: Project[];
    }>('/dashboard/stats');
  }
};
