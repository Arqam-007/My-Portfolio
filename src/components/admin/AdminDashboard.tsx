import React from 'react';
import {
  Briefcase,
  FolderKanban,
  Award,
  Wrench,
  Inbox,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Sliders,
  Plus
} from 'lucide-react';
import {
  DashboardStats,
  Inquiry,
  Project,
  Service,
  Skill,
  Tool,
  SiteSettings,
  AboutData
} from '../../types/index.ts';

interface AdminDashboardProps {
  stats: DashboardStats | null;
  settings: SiteSettings | null;
  about: AboutData | null;
  services: Service[];
  skills: Skill[];
  tools: Tool[];
  recentInquiries: Inquiry[];
  recentProjects: Project[];
  onNavigateTab: (tab: string) => void;
}

const isPlaceholderValue = (val?: string) => {
  if (!val || !val.trim()) return true;
  const trimmed = val.trim();
  return trimmed.startsWith('[') && trimmed.endsWith(']');
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  stats,
  settings,
  about,
  services,
  skills,
  tools,
  recentInquiries,
  recentProjects,
  onNavigateTab
}) => {
  // Derive exact real metrics from DB stats & live state
  const totalServices = stats?.totalServices ?? services.length;
  const publishedServices =
    stats?.publishedServices ?? services.filter((s) => s.published !== false).length;

  const totalProjects = stats?.totalProjects ?? recentProjects.length;
  const publishedProjects =
    stats?.publishedProjects ?? recentProjects.filter((p) => p.published !== false).length;

  const totalSkills = stats?.totalSkills ?? skills.length;
  const skillCategoryCount = new Set(skills.map((s) => s.category)).size;

  const totalTools = stats?.totalTools ?? tools.length;

  const totalInquiries = stats?.totalInquiries ?? recentInquiries.length;
  const newInquiries =
    stats?.newInquiries ?? recentInquiries.filter((i) => i.status === 'New').length;

  // Real Website Content Readiness Checklist
  const checks = [
    {
      label: 'Profile & Hero Copy',
      done: Boolean(settings?.name && settings?.title && settings?.heroHeadline),
      tab: 'settings'
    },
    {
      label: 'About Me Section',
      done: Boolean(about?.intro && about?.bio),
      tab: 'about'
    },
    {
      label: 'Published QA Services',
      done: publishedServices > 0,
      tab: 'services'
    },
    {
      label: 'Published Practice Projects',
      done: publishedProjects > 0,
      tab: 'projects'
    },
    {
      label: 'Skills Configured',
      done: totalSkills > 0,
      tab: 'skills'
    },
    {
      label: 'QA Tools Configured',
      done: totalTools > 0,
      tab: 'tools'
    },
    {
      label: 'Contact Details Updated',
      done:
        !isPlaceholderValue(settings?.email) &&
        !isPlaceholderValue(settings?.location) &&
        !isPlaceholderValue(settings?.linkedinUrl),
      tab: 'settings'
    }
  ];

  const completedChecks = checks.filter((c) => c.done).length;
  const totalChecks = checks.length;
  const isAllReady = completedChecks === totalChecks;

  const cards = [
    {
      label: 'Total Services',
      value: totalServices,
      sub: `${publishedServices} published live`,
      icon: Briefcase,
      tab: 'services'
    },
    {
      label: 'Practice Projects',
      value: totalProjects,
      sub: `${publishedProjects} published live`,
      icon: FolderKanban,
      tab: 'projects'
    },
    {
      label: 'Total Skills',
      value: totalSkills,
      sub: `${skillCategoryCount} ${skillCategoryCount === 1 ? 'category' : 'categories'}`,
      icon: Award,
      tab: 'skills'
    },
    {
      label: 'QA Tools',
      value: totalTools,
      sub: 'Displayed in Tools section',
      icon: Wrench,
      tab: 'tools'
    },
    {
      label: 'Contact Messages',
      value: totalInquiries,
      sub: newInquiries > 0 ? `${newInquiries} unread` : 'No unread messages',
      icon: Inbox,
      tab: 'inquiries',
      highlightSub: newInquiries > 0
    },
    {
      label: 'Website Content Status',
      value: `${completedChecks}/${totalChecks}`,
      sub: isAllReady ? 'All sections configured' : `${totalChecks - completedChecks} item needs attention`,
      icon: isAllReady ? CheckCircle2 : AlertCircle,
      tab: 'settings',
      accentCard: isAllReady
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header & Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[var(--border-line)]">
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] mb-2">
            Muhammad Umar · Software Quality Assurance
          </span>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-[var(--text-primary)] leading-tight">
            QA Portfolio Dashboard
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1.5 max-w-2xl">
            Manage live QA services, practice projects, skills, tools, profile information, and incoming contact messages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('settings')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] hover:bg-[var(--bg-secondary)] text-xs font-semibold text-[var(--text-primary)] transition-colors"
          >
            <Sliders className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>Profile & Settings</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('tools')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] hover:bg-[var(--bg-secondary)] text-xs font-semibold text-[var(--text-primary)] transition-colors"
          >
            <Wrench className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>Manage Tools</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('projects')}
            className="btn-lime inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Manage Projects</span>
          </button>
        </div>
      </div>

      {/* 6 Real-DB Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onNavigateTab(card.tab)}
              className={`text-left p-5 rounded-2xl border transition-all group ${
                card.accentCard
                  ? 'bg-[#14150F] border-[#14150F] text-[#F3F0E8] hover:border-[var(--accent-lime)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-line)] text-[var(--text-primary)]'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <span
                  className={`text-xs font-mono uppercase tracking-wider ${
                    card.accentCard ? 'text-[#F3F0E8]/70' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {card.label}
                </span>
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                    card.accentCard
                      ? 'bg-[var(--accent-lime)] text-[#14150F]'
                      : 'bg-[var(--bg-secondary)] text-[var(--accent-primary)] group-hover:bg-[var(--accent-lime)] group-hover:text-[#14150F]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-display font-bold tabular-nums leading-none">
                {card.value}
              </div>
              <div
                className={`text-xs font-mono mt-2 flex items-center justify-between ${
                  card.accentCard
                    ? 'text-[var(--accent-lime)]'
                    : card.highlightSub
                    ? 'text-[var(--accent-primary)] font-semibold'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <span>{card.sub}</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Lower Grid: Readiness + Recent Messages + Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Contact Messages */}
        <section className="lg:col-span-6 editorial-card p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2.5">
              <Inbox className="w-4 h-4 text-[var(--accent-primary)]" />
              <h2 className="text-base font-display font-bold text-[var(--text-primary)]">
                Recent Contact Messages
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('inquiries')}
              className="text-xs font-mono text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {recentInquiries.length === 0 ? (
            <div className="py-10 px-4 text-center rounded-xl bg-[var(--bg-main)] border border-dashed border-[var(--border-line)]">
              <Inbox className="w-6 h-6 text-[var(--text-muted)] mx-auto mb-2" />
              <p className="text-xs font-medium text-[var(--text-primary)]">
                No contact messages yet
              </p>
              <p className="text-[11px] font-mono text-[var(--text-muted)] mt-1">
                Submissions from your public contact form will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentInquiries.slice(0, 4).map((inq) => (
                <button
                  key={inq.id}
                  type="button"
                  onClick={() => onNavigateTab('inquiries')}
                  className="w-full text-left p-4 rounded-xl bg-[var(--bg-main)]/70 hover:bg-[var(--bg-secondary)] border border-[var(--border-subtle)] transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {inq.name}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-md shrink-0 ${
                        inq.status === 'New'
                          ? 'bg-[var(--accent-lime)] text-[#14150F] font-semibold'
                          : 'bg-[var(--bg-surface)] border border-[var(--border-line)] text-[var(--text-muted)]'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{inq.message}</p>
                  <div className="text-[11px] font-mono text-[var(--text-muted)]">
                    {inq.projectType || 'General Inquiry'} ·{' '}
                    {new Date(inq.createdAt).toLocaleDateString()}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* QA Practice Projects */}
        <section className="lg:col-span-6 editorial-card p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2.5">
              <FolderKanban className="w-4 h-4 text-[var(--accent-primary)]" />
              <h2 className="text-base font-display font-bold text-[var(--text-primary)]">
                QA Practice Projects
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('projects')}
              className="text-xs font-mono text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
            >
              <span>Manage</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {recentProjects.length === 0 ? (
            <div className="py-10 px-4 text-center rounded-xl bg-[var(--bg-main)] border border-dashed border-[var(--border-line)]">
              <FolderKanban className="w-6 h-6 text-[var(--text-muted)] mx-auto mb-2" />
              <p className="text-xs font-medium text-[var(--text-primary)]">
                No practice projects yet
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {[...recentProjects]
                .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
                .slice(0, 4)
                .map((proj) => (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => onNavigateTab('projects')}
                    className="w-full text-left p-3 rounded-xl bg-[var(--bg-main)]/70 hover:bg-[var(--bg-secondary)] border border-[var(--border-subtle)] transition-colors flex items-center gap-3.5"
                  >
                    <img
                      src={proj.mainImage}
                      alt={proj.title}
                      className="w-14 h-10 object-cover rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                        {proj.title}
                      </div>
                      <div className="text-[11px] font-mono text-[var(--text-muted)] truncate mt-0.5">
                        {proj.category} · {(proj.technologies || []).slice(0, 3).join(', ')}
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-md shrink-0 ${
                        proj.published
                          ? 'bg-[#4B5E14]/12 text-[#4B5E14] font-semibold'
                          : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-line)]'
                      }`}
                    >
                      {proj.published ? 'Live' : 'Draft'}
                    </span>
                  </button>
                ))}
            </div>
          )}
        </section>

        {/* Real Website Content Status Checklist */}
        <section className="lg:col-span-12 editorial-card p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-[var(--border-subtle)]">
            <div>
              <h2 className="text-base font-display font-bold text-[var(--text-primary)]">
                Website Content Readiness
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Live checklist generated from your current portfolio database records.
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-[var(--accent-primary)] bg-[var(--accent-lime)]/35 px-3 py-1 rounded-md self-start sm:self-auto">
              {completedChecks} of {totalChecks} Ready
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {checks.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onNavigateTab(item.tab)}
                className={`flex items-center gap-2.5 p-3 rounded-xl border text-left text-xs transition-colors ${
                  item.done
                    ? 'bg-[var(--bg-main)]/60 border-[var(--border-subtle)] hover:border-[var(--border-line)] text-[var(--text-primary)]'
                    : 'bg-amber-50/80 border-amber-200 hover:border-amber-300 text-amber-950'
                }`}
              >
                {item.done ? (
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                )}
                <span className="font-medium leading-tight">{item.label}</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
