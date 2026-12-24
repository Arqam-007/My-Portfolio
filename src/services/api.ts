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

const TOKEN_KEY = 'arqam_admin_token';
const USER_KEY = 'arqam_admin_user';

// In-memory fallback if localStorage is unavailable or restricted in iframe sandbox
let memoryToken: string | null = null;
let memoryUser: AdminUser | null = null;

export const authStorage = {
  getToken: (): string | null => {
    try {
      return localStorage.getItem(TOKEN_KEY) || memoryToken;
    } catch {
      return memoryToken;
    }
  },
  setToken: (token: string) => {
    memoryToken = token;
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // fallback in memory
    }
  },
  getUser: (): AdminUser | null => {
    try {
      const data = localStorage.getItem(USER_KEY);
      if (data && data !== 'undefined') {
        return JSON.parse(data);
      }
      return memoryUser;
    } catch {
      return memoryUser;
    }
  },
  setUser: (user: AdminUser) => {
    memoryUser = user;
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      // fallback in memory
    }
  },
  clear: () => {
    memoryToken = null;
    memoryUser = null;
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch {
      // ignore
    }
  }
};

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = authStorage.getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>)
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`/api${endpoint}`, {
      ...options,
      headers
    });
  } catch (netErr: any) {
    throw new Error(netErr?.message || 'Network request failed. Please check connection.');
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
    return request<{ user: AdminUser }>('/auth/me');
  },

  logout: () => {
    authStorage.clear();
  },

  updateProfile: async (data: { name?: string; email?: string; currentPassword?: string; newPassword?: string }) => {
    return request<{ message: string; user: AdminUser }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  // PROJECTS
  getProjects: async (category?: string, search?: string, all = false) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    if (all) params.append('all', 'true');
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

  // TESTIMONIALS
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
    return request<{ message: string; portraitUrl: string; settings: SiteSettings }>('/upload/portrait', {
      method: 'POST',
      body: JSON.stringify({ image })
    });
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
