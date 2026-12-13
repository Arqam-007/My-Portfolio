import React, { useState } from 'react';
import {
  ExternalLink,
  Github,
  ArrowUpRight,
  Search,
  Eye
} from 'lucide-react';
import { Project } from '../../types/index.ts';
import { ProjectDevice } from '../devices/ProjectDevice.tsx';
import { CaseStudyModal } from '../modals/CaseStudyModal.tsx';

interface ProjectsProps {
  projects: Project[];
}

export const Projects: React.FC<ProjectsProps> = ({ projects = [] }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeModalProject, setActiveModalProject] = useState<Project | null>(null);

  const safeProjects = Array.isArray(projects)
    ? projects
        .filter((p) => p && p.published !== false)
        .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99))
    : [];

  const categories = [
    'All',
    ...Array.from(new Set(safeProjects.map((p) => p.category || 'Web')))
  ];

  const filteredProjects = safeProjects.filter((p) => {
    const category = p.category || 'Web';
    const title = p.title || '';
    const description = p.description || '';
    const technologies = Array.isArray(p.technologies) ? p.technologies : [];

    const matchesCategory =
      selectedCategory === 'All' ||
      category.toLowerCase() === selectedCategory.toLowerCase();

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      title.toLowerCase().includes(q) ||
      description.toLowerCase().includes(q) ||
      technologies.some((t) => (t || '').toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  const handleContactClick = () => {
    const contactElem = document.getElementById('contact');
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="projects" className="py-24 relative border-t border-[var(--border-line)] bg-[var(--bg-main)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent-primary)] uppercase tracking-widest mb-3 font-semibold">
              <span>Projects</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-[var(--text-primary)] tracking-tight text-balance">
              Featured Projects & Systems
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-md font-normal leading-relaxed">
            Real software systems engineered for funded startups, commercial platforms, and international clients worldwide.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-12 pb-6 border-b border-[var(--border-line)]">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-mono rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[var(--bg-ink)] text-[var(--accent-lime)] font-semibold border border-[var(--bg-ink)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-line)] hover:border-[var(--accent-primary)]/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by tech or title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-lg pl-8 pr-3 py-1.5 text-xs font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
            />
          </div>
        </div>

        {/* Projects List */}
        {filteredProjects.length === 0 ? (
          <div className="p-12 text-center border border-[var(--border-subtle)] rounded-2xl bg-[var(--bg-surface)]">
            <p className="text-sm text-[var(--text-secondary)]">
              No projects found matching the selected criteria.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-3 text-xs font-mono font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {filteredProjects.map((project, idx) => {
              const isEven = idx % 2 === 0;
              const techs = Array.isArray(project.technologies) ? project.technologies : [];
              const device = project.deviceType || (project.category === 'Mobile' ? 'mobile' : 'laptop');

              return (
                <div
                  key={project.id || project.slug}
                  className="editorial-card rounded-2xl overflow-hidden"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
                    {/* Device Showcase Column */}
                    <div
                      className={`lg:col-span-7 p-6 sm:p-10 flex items-center justify-center bg-[var(--bg-secondary)] border-b lg:border-b-0 ${
                        isEven
                          ? 'lg:border-r border-[var(--border-subtle)]'
                          : 'lg:order-2 lg:border-l border-[var(--border-subtle)]'
                      }`}
                    >
                      <ProjectDevice
                        type={device}
                        image={project.mainImage}
                        title={project.title}
                        className="w-full"
                      />
                    </div>

                    {/* Project Details Column */}
                    <div
                      className={`lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6 ${
                        isEven ? '' : 'lg:order-1'
                      }`}
                    >
                      <div className="space-y-4">
                        {/* Unboxed Metadata Header */}
                        <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent-primary)]">
                          <span className="font-semibold">{project.category}</span>
                          <span className="text-[var(--text-muted)]" aria-hidden="true">·</span>
                          <span className="text-[var(--text-secondary)]">{project.clientType || 'Commercial Platform'}</span>
                        </div>

                        {/* Title */}
                        <h3 className="text-2xl font-bold font-display text-[var(--text-primary)]">
                          {project.title}
                        </h3>

                        {/* Description */}
                        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                          {project.description}
                        </p>

                        {/* Key Results / Metrics */}
                        {project.results && (
                          <div className="p-3.5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)] leading-relaxed">
                            <span className="font-mono text-[var(--accent-primary)] font-semibold block mb-1">
                              Outcome & Performance:
                            </span>
                            {project.results}
                          </div>
                        )}

                        {/* Tech Stack */}
                        <div className="pt-2">
                          <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider mb-1.5">
                            Core Technologies
                          </div>
                          <div className="text-xs font-mono text-[var(--text-secondary)] leading-relaxed">
                            {techs.join(' · ')}
                          </div>
                        </div>
                      </div>

                      {/* Action Links */}
                      <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-4">
                        <button
                          onClick={() => setActiveModalProject(project)}
                          className="btn-lime inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View Full Case Study</span>
                        </button>

                        {project.demoUrl && (
                          <a
                            href={project.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-mono font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors"
                          >
                            <span>Live Demo</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}

                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-mono font-medium text-[var(--text-secondary)] hover:text-[var(--accent-primary)] transition-colors"
                          >
                            <Github className="w-3 h-3" />
                            <span>Code</span>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Case Study Modal */}
      {activeModalProject && (
        <CaseStudyModal
          project={activeModalProject}
          onClose={() => setActiveModalProject(null)}
          onContactClick={handleContactClick}
        />
      )}
    </section>
  );
};
