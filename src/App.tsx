/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { api, authStorage } from './services/api.ts';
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
} from './types/index.ts';

// Layout & Public Portfolio Components
import { Navbar } from './components/layout/Navbar.tsx';
import { Hero } from './components/sections/Hero.tsx';
import { About } from './components/sections/About.tsx';
import { Services } from './components/sections/Services.tsx';
import { Projects } from './components/sections/Projects.tsx';
import { Skills } from './components/sections/Skills.tsx';
import { Tools } from './components/sections/Tools.tsx';
import { Contact } from './components/sections/Contact.tsx';
import { Footer } from './components/layout/Footer.tsx';

// Admin Components
import { AdminLogin } from './components/admin/AdminLogin.tsx';
import { AdminLayout } from './components/admin/AdminLayout.tsx';
import { AdminDashboard } from './components/admin/AdminDashboard.tsx';
import { AdminProjects } from './components/admin/AdminProjects.tsx';
import { AdminServices } from './components/admin/AdminServices.tsx';
import { AdminSkills } from './components/admin/AdminSkills.tsx';
import { AdminTools } from './components/admin/AdminTools.tsx';
import { AdminTestimonials } from './components/admin/AdminTestimonials.tsx';
import { AdminAbout } from './components/admin/AdminAbout.tsx';
import { AdminSettings } from './components/admin/AdminSettings.tsx';
import { AdminInquiries } from './components/admin/AdminInquiries.tsx';
import { initialSeedData } from '../server/seedData.ts';

export default function App() {
  const [view, setView] = useState<'portfolio' | 'admin'>('portfolio');
  const [adminTab, setAdminTab] = useState<string>('dashboard');
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  // Data states with immediate fallback hydration
  const [settings, setSettings] = useState<SiteSettings | null>(initialSeedData.settings);
  const [about, setAbout] = useState<AboutData | null>(initialSeedData.about);
  const [projects, setProjects] = useState<Project[]>(initialSeedData.projects);
  const [services, setServices] = useState<Service[]>(initialSeedData.services);
  const [skills, setSkills] = useState<Skill[]>(initialSeedData.skills as Skill[]);
  const [tools, setTools] = useState<Tool[]>(initialSeedData.tools);
  const [testimonials, setTestimonials] = useState<Testimonial[]>(initialSeedData.testimonials);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const [loading, setLoading] = useState(false);

  // Check URL hash for admin mode on mount
  useEffect(() => {
    if (window.location.hash === '#admin' || window.location.pathname === '/admin') {
      setView('admin');
    }
  }, []);

  // Restore authenticated session
  useEffect(() => {
    const savedUser = authStorage.getUser();
    const token = authStorage.getToken();
    if (token && savedUser) {
      setAdminUser(savedUser);
      // Validate token with backend
      api
        .getCurrentUser()
        .then((res) => setAdminUser(res.user))
        .catch(() => {
          authStorage.clear();
          setAdminUser(null);
        });
    }
  }, []);

  // Load public and initial content
  const loadContent = async () => {
    try {
      setLoading(true);
      const [
        settingsRes,
        aboutRes,
        projectsRes,
        servicesRes,
        skillsRes,
        toolsRes,
        testimonialsRes
      ] = await Promise.all([
        api.getSettings().catch(() => ({ settings: null })),
        api.getAbout().catch(() => ({ about: null })),
        api.getProjects(undefined, undefined, !!adminUser).catch(() => ({ projects: [] })),
        api.getServices().catch(() => ({ services: [] })),
        api.getSkills().catch(() => ({ skills: [] })),
        api.getTools().catch(() => ({ tools: [] })),
        api.getTestimonials().catch(() => ({ testimonials: [] }))
      ]);

      if (settingsRes?.settings) setSettings(settingsRes.settings);
      if (aboutRes?.about) setAbout(aboutRes.about);
      if (Array.isArray(projectsRes?.projects) && projectsRes.projects.length > 0) {
        setProjects(projectsRes.projects);
      }
      if (Array.isArray(servicesRes?.services) && servicesRes.services.length > 0) {
        setServices(servicesRes.services);
      }
      if (Array.isArray(skillsRes?.skills) && skillsRes.skills.length > 0) {
        setSkills(skillsRes.skills);
      }
      if (Array.isArray(toolsRes?.tools) && toolsRes.tools.length > 0) {
        setTools(toolsRes.tools);
      }
      if (Array.isArray(testimonialsRes?.testimonials) && testimonialsRes.testimonials.length > 0) {
        setTestimonials(testimonialsRes.testimonials);
      }
    } catch (err) {
      console.error('Error fetching portfolio content:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, [adminUser]);

  // Sync dynamic SEO title and meta tags from CMS settings
  useEffect(() => {
    if (settings?.seoTitle) {
      document.title = settings.seoTitle;
      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', settings.seoTitle);
      const twitterTitle = document.querySelector('meta[name="twitter:title"]');
      if (twitterTitle) twitterTitle.setAttribute('content', settings.seoTitle);
    }
    if (settings?.seoDescription) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', settings.seoDescription);
      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', settings.seoDescription);
      const twitterDesc = document.querySelector('meta[name="twitter:description"]');
      if (twitterDesc) twitterDesc.setAttribute('content', settings.seoDescription);
    }
  }, [settings?.seoTitle, settings?.seoDescription]);

  // Load admin dashboard data & inquiries when admin is active
  const loadAdminData = async () => {
    if (!adminUser) return;
    try {
      const [dashRes, inqRes, projRes] = await Promise.all([
        api.getDashboardStats().catch(() => null),
        api.getInquiries().catch(() => ({ inquiries: [] })),
        api.getProjects(undefined, undefined, true).catch(() => ({ projects: [] }))
      ]);

      if (dashRes) {
        setStats(dashRes.stats);
      }
      if (inqRes.inquiries) {
        setInquiries(inqRes.inquiries);
      }
      if (projRes.projects) {
        setProjects(projRes.projects);
      }
    } catch (err) {
      console.error('Error loading admin stats:', err);
    }
  };

  useEffect(() => {
    if (view === 'admin' && adminUser) {
      loadAdminData();
    }
  }, [view, adminUser]);

  // Project CRUD handlers
  const handleSaveProject = async (projectData: Partial<Project>, id?: string) => {
    if (id) {
      const res = await api.updateProject(id, projectData);
      setProjects((prev) => prev.map((p) => (p.id === id ? res.project : p)));
    } else {
      const res = await api.createProject(projectData);
      setProjects((prev) => [...prev, res.project]);
    }
    loadAdminData();
  };

  const handleDeleteProject = async (id: string) => {
    await api.deleteProject(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    loadAdminData();
  };

  // Service CRUD handlers
  const handleSaveService = async (serviceData: Partial<Service>, id?: string) => {
    if (id) {
      const res = await api.updateService(id, serviceData);
      setServices((prev) => prev.map((s) => (s.id === id ? res.service : s)));
    } else {
      const res = await api.createService(serviceData);
      setServices((prev) => [...prev, res.service]);
    }
    loadAdminData();
  };

  const handleDeleteService = async (id: string) => {
    await api.deleteService(id);
    setServices((prev) => prev.filter((s) => s.id !== id));
    loadAdminData();
  };

  // Skill CRUD handlers
  const handleSaveSkill = async (skillData: Partial<Skill>, id?: string) => {
    if (id) {
      const res = await api.updateSkill(id, skillData);
      setSkills((prev) => prev.map((s) => (s.id === id ? res.skill : s)));
    } else {
      const res = await api.createSkill(skillData);
      setSkills((prev) => [...prev, res.skill]);
    }
    loadAdminData();
  };

  const handleDeleteSkill = async (id: string) => {
    await api.deleteSkill(id);
    setSkills((prev) => prev.filter((s) => s.id !== id));
    loadAdminData();
  };

  // Tool CRUD handlers
  const handleSaveTool = async (toolData: Partial<Tool>, id?: string) => {
    if (id) {
      const res = await api.updateTool(id, toolData);
      setTools((prev) => prev.map((t) => (t.id === id ? res.tool : t)));
    } else {
      const res = await api.createTool(toolData);
      setTools((prev) => [...prev, res.tool]);
    }
    loadAdminData();
  };

  const handleDeleteTool = async (id: string) => {
    await api.deleteTool(id);
    setTools((prev) => prev.filter((t) => t.id !== id));
    loadAdminData();
  };

  // Testimonial CRUD handlers
  const handleSaveTestimonial = async (data: Partial<Testimonial>, id?: string) => {
    if (id) {
      const res = await api.updateTestimonial(id, data);
      setTestimonials((prev) => prev.map((t) => (t.id === id ? res.testimonial : t)));
    } else {
      const res = await api.createTestimonial(data);
      setTestimonials((prev) => [...prev, res.testimonial]);
    }
    loadAdminData();
  };

  const handleDeleteTestimonial = async (id: string) => {
    await api.deleteTestimonial(id);
    setTestimonials((prev) => prev.filter((t) => t.id !== id));
    loadAdminData();
  };

  // About update handler
  const handleSaveAbout = async (data: Partial<AboutData>) => {
    const res = await api.updateAbout(data);
    setAbout(res.about);
  };

  // Settings update handler
  const handleSaveSettings = async (data: Partial<SiteSettings>) => {
    const res = await api.updateSettings(data);
    setSettings(res.settings);
  };

  // Inquiry update handler
  const handleUpdateInquiryStatus = async (id: string, status: Inquiry['status']) => {
    const res = await api.updateInquiryStatus(id, status);
    setInquiries((prev) => prev.map((i) => (i.id === id ? res.inquiry : i)));
    loadAdminData();
  };

  const handleDeleteInquiry = async (id: string) => {
    await api.deleteInquiry(id);
    setInquiries((prev) => prev.filter((i) => i.id !== id));
    loadAdminData();
  };

  const handleLogout = () => {
    api.logout();
    setAdminUser(null);
    setView('portfolio');
    window.location.hash = '';
  };

  /* ==========================================================================
     ADMIN VIEW
     ========================================================================== */
  if (view === 'admin') {
    if (!adminUser) {
      return (
        <AdminLogin
          onLoginSuccess={(user) => setAdminUser(user)}
          onBackToSite={() => {
            setView('portfolio');
            window.location.hash = '';
          }}
        />
      );
    }

    const unreadInquiries = inquiries.filter((i) => i.status === 'New').length;

    return (
      <AdminLayout
        user={adminUser}
        activeTab={adminTab}
        onTabChange={(tab) => setAdminTab(tab)}
        onLogout={handleLogout}
        onViewSite={() => {
          setView('portfolio');
          window.location.hash = '';
        }}
        unreadInquiriesCount={unreadInquiries}
        isMongoConnected={stats?.isMongoConnected}
      >
        {adminTab === 'dashboard' && (
          <AdminDashboard
            stats={stats}
            settings={settings}
            about={about}
            services={services}
            skills={skills}
            tools={tools}
            recentInquiries={inquiries}
            recentProjects={projects}
            onNavigateTab={(tab) => setAdminTab(tab)}
          />
        )}

        {adminTab === 'projects' && (
          <AdminProjects
            projects={projects}
            onSaveProject={handleSaveProject}
            onDeleteProject={handleDeleteProject}
          />
        )}

        {adminTab === 'services' && (
          <AdminServices
            services={services}
            onSaveService={handleSaveService}
            onDeleteService={handleDeleteService}
          />
        )}

        {adminTab === 'skills' && (
          <AdminSkills
            skills={skills}
            onSaveSkill={handleSaveSkill}
            onDeleteSkill={handleDeleteSkill}
          />
        )}

        {adminTab === 'tools' && (
          <AdminTools
            tools={tools}
            onSaveTool={handleSaveTool}
            onDeleteTool={handleDeleteTool}
          />
        )}

        {adminTab === 'testimonials' && (
          <AdminTestimonials
            testimonials={testimonials}
            onSaveTestimonial={handleSaveTestimonial}
            onDeleteTestimonial={handleDeleteTestimonial}
          />
        )}

        {adminTab === 'about' && (
          <AdminAbout about={about} onSaveAbout={handleSaveAbout} />
        )}

        {adminTab === 'settings' && (
          <AdminSettings
            settings={settings}
            onSaveSettings={handleSaveSettings}
            onNavigateTab={(tab) => setAdminTab(tab)}
          />
        )}

        {adminTab === 'inquiries' && (
          <AdminInquiries
            inquiries={inquiries}
            onUpdateStatus={handleUpdateInquiryStatus}
            onDeleteInquiry={handleDeleteInquiry}
          />
        )}
      </AdminLayout>
    );
  }

  /* ==========================================================================
     PUBLIC PORTFOLIO VIEW
     ========================================================================== */
  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex flex-col font-sans selection:bg-[var(--accent-lime)] selection:text-[var(--text-primary)]">
      {/* Sticky Editorial Navbar */}
      <Navbar settings={settings} />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* Hero Section */}
        <Hero settings={settings} />

        {/* About Me */}
        <About about={about} />

        {/* Services */}
        <Services services={services} />

        {/* QA Practice Projects */}
        <Projects projects={projects} />

        {/* Skills */}
        <Skills skills={skills} />

        {/* Tools & Technologies */}
        <Tools tools={tools} />

        {/* Contact */}
        <Contact settings={settings} />
      </main>

      {/* Footer with Intentional Admin Access */}
      <Footer
        settings={settings}
        onNavigateAdmin={() => {
          setView('admin');
          window.location.hash = 'admin';
        }}
      />
    </div>
  );
}
