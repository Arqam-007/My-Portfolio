import React, { useState } from 'react';
import {
  LayoutDashboard,
  FolderGit2,
  Briefcase,
  Cpu,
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
import { AdminUser, DashboardStats } from '../../types/index.ts';

interface AdminLayoutProps {
  user: AdminUser;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onLogout: () => void;
  onViewSite: () => void;
  unreadInquiriesCount?: number;
  isMongoConnected?: boolean;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  user,
  activeTab,
  onTabChange,
  onLogout,
  onViewSite,
  unreadInquiriesCount = 0,
  isMongoConnected = false,
  children
}) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
    { id: 'services', label: 'Services', icon: Briefcase },
    { id: 'skills', label: 'Skills & Tech', icon: Cpu },
    { id: 'testimonials', label: 'Testimonials', icon: MessageSquare },
    { id: 'about', label: 'About & Bio', icon: User },
    { id: 'settings', label: 'Site Settings', icon: Sliders },
    {
      id: 'inquiries',
      label: 'Client Inquiries',
      icon: Inbox,
      badge: unreadInquiriesCount > 0 ? unreadInquiriesCount : undefined
    }
  ];

  return (
    <div className="min-h-screen bg-[#08090d] text-zinc-100 flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[#0d1017] border-b border-white/10 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white text-sm">
            AB
          </div>
          <span className="font-display font-bold text-white text-base">Arqam Butt CMS</span>
        </div>
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-2 text-zinc-300 hover:text-white"
        >
          {mobileSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`${
          mobileSidebarOpen ? 'block' : 'hidden'
        } md:block w-full md:w-64 bg-[#0c0e15] border-r border-white/10 shrink-0 md:min-h-screen flex flex-col justify-between p-4 z-20`}
      >
        <div>
          {/* Brand header */}
          <div className="hidden md:flex items-center gap-3 px-2 py-3 mb-6 border-b border-white/10">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-600 to-cyan-400 p-[1px] flex items-center justify-center">
              <div className="w-full h-full bg-[#0a0c12] rounded-[7px] flex items-center justify-center font-display font-bold text-white">
                AB
              </div>
            </div>
            <div>
              <div className="font-display font-bold text-white text-sm">Arqam Butt</div>
              <div className="text-[11px] font-mono text-indigo-400">Engineering CMS</div>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onTabChange(item.id);
                    setMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white font-semibold shadow-md shadow-indigo-600/30'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-400 text-indigo-950">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions & User Profile */}
        <div className="pt-4 border-t border-white/10 space-y-2">
          {/* Database indicator */}
          <div className="px-3 py-1.5 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-between text-[11px] font-mono">
            <span className="text-zinc-400 flex items-center gap-1.5">
              <Database className="w-3 h-3 text-indigo-400" />
              <span>Storage</span>
            </span>
            <span className={isMongoConnected ? 'text-emerald-400' : 'text-amber-400'}>
              {isMongoConnected ? 'MongoDB' : 'Persistent File'}
            </span>
          </div>

          <button
            onClick={onViewSite}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>View Public Site</span>
          </button>

          <button
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-red-400 hover:text-red-300 hover:bg-red-950/20 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>

          <div className="px-3 pt-2 text-[11px] font-mono text-zinc-400 truncate">
            {user.email}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full overflow-y-auto">
        {children}
      </main>
    </div>
  );
};
