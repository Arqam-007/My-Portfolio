import React, { useState } from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Briefcase,
  Award,
  Wrench,
  MessageSquare,
  Sliders,
  User,
  Inbox,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Database
} from 'lucide-react';
import { AdminUser } from '../../types/index.ts';

interface AdminLayoutProps {
  user: AdminUser;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
  onViewSite: () => void;
  unreadInquiriesCount?: number;
  isMongoConnected?: boolean;
  storageMode?: 'mysql' | 'local';
  children: React.ReactNode;
}

const TAB_TITLES: Record<string, string> = {
  dashboard: 'QA Portfolio Dashboard',
  services: 'QA Services',
  projects: 'QA Practice Projects',
  skills: 'Skills & Expertise',
  tools: 'QA Tools',
  inquiries: 'Contact Messages',
  about: 'About Me',
  settings: 'Profile & Settings',
  testimonials: 'References'
};

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  user,
  activeTab,
  onTabChange,
  onLogout,
  onViewSite,
  unreadInquiriesCount = 0,
  isMongoConnected = false,
  storageMode,
  children
}) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const navGroups = [
    {
      heading: 'Overview',
      items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }]
    },
    {
      heading: 'Portfolio Content',
      items: [
        { id: 'services', label: 'QA Services', icon: Briefcase },
        { id: 'projects', label: 'Practice Projects', icon: FolderKanban },
        { id: 'skills', label: 'Skills', icon: Award },
        { id: 'tools', label: 'Tools', icon: Wrench },
        { id: 'about', label: 'About Me', icon: User },
        { id: 'testimonials', label: 'References', icon: MessageSquare }
      ]
    },
    {
      heading: 'Inbox & Configuration',
      items: [
        {
          id: 'inquiries',
          label: 'Contact Messages',
          icon: Inbox,
          badge: unreadInquiriesCount > 0 ? unreadInquiriesCount : undefined
        },
        { id: 'settings', label: 'Profile & Settings', icon: Sliders }
      ]
    }
  ];

  const handleSelectTab = (tabId: string) => {
    onTabChange(tabId);
    setMobileSidebarOpen(false);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full justify-between p-5">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between pb-5 mb-6 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent-lime)] text-[#14150F] flex items-center justify-center font-display font-bold text-sm shrink-0">
              MU
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-[#F3F0E8] text-sm leading-tight truncate">
                Muhammad Umar
              </div>
              <div className="text-[10px] font-mono text-[var(--accent-lime)] uppercase tracking-wider mt-0.5 truncate">
                QA Tester Admin
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="md:hidden p-1.5 text-[#F3F0E8]/70 hover:text-white rounded-lg"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="space-y-6">
          {navGroups.map((group) => (
            <div key={group.heading}>
              <div className="px-3 mb-2 text-[10px] font-mono uppercase tracking-[0.14em] text-[#F3F0E8]/40">
                {group.heading}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-[var(--accent-lime)] text-[#14150F] font-semibold'
                          : 'text-[#F3F0E8]/72 hover:text-[#F3F0E8] hover:bg-white/[0.06]'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && (
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                            isActive
                              ? 'bg-[#14150F] text-[var(--accent-lime)]'
                              : 'bg-[var(--accent-lime)] text-[#14150F]'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Controls */}
      <div className="pt-5 mt-6 border-t border-white/10 space-y-2.5">
        <div className="px-3 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-between text-[11px] font-mono">
          <span className="text-[#F3F0E8]/60 flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-[var(--accent-lime)]" />
            <span>Storage</span>
          </span>
          <span className="text-[#F3F0E8] font-medium">
            {storageMode === 'mysql' ? 'MySQL' : isMongoConnected ? 'MongoDB' : 'Local DB'}
          </span>
        </div>

        <button
          type="button"
          onClick={onViewSite}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#F3F0E8]/80 hover:text-white hover:bg-white/[0.07] transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>View Public Site</span>
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-[#F3F0E8]/70 hover:text-red-300 hover:bg-red-500/15 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>

        <div className="px-3 pt-1">
          <div className="text-xs font-medium text-[#F3F0E8] truncate">{user.name}</div>
          <div className="text-[11px] font-mono text-[#F3F0E8]/45 truncate">{user.email}</div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] flex">
      {/* Desktop Ink Sidebar */}
      <aside className="hidden md:block w-[264px] shrink-0 bg-[#14150F] sticky top-0 h-screen overflow-y-auto border-r border-[#14150F]">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#14150F]/55 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative w-[272px] max-w-[82vw] bg-[#14150F] h-full overflow-y-auto shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[var(--bg-main)]/92 backdrop-blur-md border-b border-[var(--border-subtle)] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="text-sm font-display font-bold text-[var(--text-primary)] truncate">
                {TAB_TITLES[activeTab] || 'QA Portfolio Dashboard'}
              </div>
              <div className="hidden sm:block text-[11px] font-mono text-[var(--text-muted)] truncate">
                Muhammad Umar · QA Tester | Software Quality Assurance
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onViewSite}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] hover:bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-primary)] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
              <span className="hidden sm:inline">View Site</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full">{children}</main>
      </div>
    </div>
  );
};
