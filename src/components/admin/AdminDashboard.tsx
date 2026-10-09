import React from 'react';
import {
  FolderGit2,
  Inbox,
  Briefcase,
  Cpu,
  MessageSquare,
  ArrowRight,
  PlusCircle,
  Eye,
  Sliders,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';
import { DashboardStats, Inquiry, Project } from '../../types/index.ts';

interface AdminDashboardProps {
  stats: DashboardStats | null;
  recentInquiries: Inquiry[];
  recentProjects: Project[];
  onNavigateTab: (tab: string) => void;
  onSelectProject?: (project: Project) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  stats,
  recentInquiries,
  recentProjects,
  onNavigateTab
}) => {
  return (
    <div className="space-y-8">
      {/* Top Welcome & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display text-white">
            Engineering CMS Overview
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 font-mono mt-1">
            Real-time control over portfolio projects, skills, services, and incoming client inquiries.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateTab('settings')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 text-xs font-medium border border-indigo-500/30 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Profile & Portrait Studio</span>
          </button>
          <button
            onClick={() => onNavigateTab('projects')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Manage Projects</span>
          </button>
          <button
            onClick={() => onNavigateTab('settings')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-medium border border-white/10 transition-colors"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Site Settings</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Projects */}
        <div
          onClick={() => onNavigateTab('projects')}
          className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.08] hover:border-indigo-500/40 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-zinc-400">Total Projects</span>
            <FolderGit2 className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-3xl font-bold font-display text-white tabular-nums">
            {stats?.totalProjects ?? 0}
          </div>
          <div className="text-[11px] font-mono text-emerald-400 mt-1">
            {stats?.publishedProjects ?? 0} Live on site
          </div>
        </div>

        {/* Inquiries */}
        <div
          onClick={() => onNavigateTab('inquiries')}
          className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.08] hover:border-indigo-500/40 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-zinc-400">Client Inquiries</span>
            <Inbox className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-3xl font-bold font-display text-white tabular-nums">
            {stats?.totalInquiries ?? 0}
          </div>
          <div className="text-[11px] font-mono text-amber-400 mt-1">
            {stats?.newInquiries ?? 0} New pending
          </div>
        </div>

        {/* Services */}
        <div
          onClick={() => onNavigateTab('services')}
          className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.08] hover:border-indigo-500/40 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-zinc-400">Services</span>
            <Briefcase className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-3xl font-bold font-display text-white tabular-nums">
            {stats?.totalServices ?? 0}
          </div>
          <div className="text-[11px] font-mono text-zinc-400 mt-1">
            Interactive service cards
          </div>
        </div>

        {/* Skills */}
        <div
          onClick={() => onNavigateTab('skills')}
          className="p-5 rounded-xl bg-white/[0.02] border border-white/[0.08] hover:border-indigo-500/40 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono text-zinc-400">Skills Tracked</span>
            <Cpu className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-3xl font-bold font-display text-white tabular-nums">
            {stats?.totalSkills ?? 0}
          </div>
          <div className="text-[11px] font-mono text-zinc-400 mt-1">
            Across 6 tech categories
          </div>
        </div>
      </div>

      {/* Two Columns: Recent Inquiries & Recent Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Inquiries */}
        <div className="p-6 rounded-xl bg-[#0b0e14] border border-white/[0.08] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Inbox className="w-4 h-4 text-indigo-400" />
              <h2 className="text-base font-bold font-display text-white">Recent Inquiries</h2>
            </div>
            <button
              onClick={() => onNavigateTab('inquiries')}
              className="text-xs font-mono text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {recentInquiries.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-400 font-mono">
              No inquiries received yet.
            </div>
          ) : (
            <div className="space-y-3">
              {recentInquiries.slice(0, 4).map((inq) => (
                <div
                  key={inq.id}
                  onClick={() => onNavigateTab('inquiries')}
                  className="p-3.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 cursor-pointer transition-colors space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-white">{inq.name}</span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                        inq.status === 'New'
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-400 truncate">{inq.message}</div>
                  <div className="text-[11px] font-mono text-indigo-400 flex items-center gap-2">
                    <span>{inq.projectType}</span>
                    <span>·</span>
                    <span>{inq.budget}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Projects */}
        <div className="p-6 rounded-xl bg-[#0b0e14] border border-white/[0.08] space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-indigo-400" />
              <h2 className="text-base font-bold font-display text-white">Project Showcase</h2>
            </div>
            <button
              onClick={() => onNavigateTab('projects')}
              className="text-xs font-mono text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {recentProjects.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-400 font-mono">
              No projects configured.
            </div>
          ) : (
            <div className="space-y-3">
              {recentProjects.slice(0, 4).map((proj) => (
                <div
                  key={proj.id}
                  onClick={() => onNavigateTab('projects')}
                  className="p-3.5 rounded-lg bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 cursor-pointer transition-colors flex items-center gap-3"
                >
                  <img
                    src={proj.mainImage}
                    alt={proj.title}
                    className="w-12 h-10 object-cover rounded bg-black shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white truncate">
                        {proj.title}
                      </span>
                      {proj.featured && (
                        <span className="text-[10px] font-mono text-indigo-300 bg-indigo-900/40 px-1.5 rounded">
                          Featured
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono text-zinc-400 truncate">
                      {proj.category} · {proj.technologies.slice(0, 3).join(', ')}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded shrink-0 ${
                      proj.published ? 'text-emerald-400' : 'text-zinc-500'
                    }`}
                  >
                    {proj.published ? 'Published' : 'Draft'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
