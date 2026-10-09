import React, { useState } from 'react';
import {
  ExternalLink,
  Github,
  ArrowRight,
  Search,
  Sparkles,
  Layers
} from 'lucide-react';
import { Project } from '../../types/index.ts';
import { ProjectDevice } from '../devices/ProjectDevice.tsx';
import { CaseStudyModal } from '../modals/CaseStudyModal.tsx';

interface ProjectsProps {
  projects: Project[];
  highlightCategory?: string | null;
}

const CATEGORIES = [
  'All',
  'Web',
  'Mobile',
  'Backend',
  'SaaS',
  'DevOps',
  'AI',
  'E-commerce',
  'Unity'
];

export const Projects: React.FC<ProjectsProps> = ({ projects = [], highlightCategory }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>(highlightCategory || 'All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeModalProject, setActiveModalProject] = useState<Project | null>(null);

  // Sync if highlightCategory changes from constellation click
  React.useEffect(() => {
    if (highlightCategory) {
      setSelectedCategory(highlightCategory);
    }
  }, [highlightCategory]);

  const safeProjects = Array.isArray(projects) ? projects : [];

  const filteredProjects = safeProjects.filter((p) => {
    if (!p) return false;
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
    try {
      const contactElem = document.getElementById('contact');
      if (contactElem) {
        contactElem.scrollIntoView({ behavior: 'smooth' });
      }
    } catch {
      // scroll fallback
    }
  };

  return (
    <section id="projects" className="py-24 relative border-t border-white/[0.06] bg-[#08090d]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 tracking-wider uppercase mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>3D Device Showcase</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight">
              Featured Engineering Projects
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md font-normal leading-relaxed">
            Scalable digital products presented inside interactive 3D device frames, engineered for performance and international clients.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-12">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 p-1.5 bg-white/[0.03] border border-white/[0.08] rounded-xl overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-mono font-medium rounded-lg whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search tech or project..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl pl-9 pr-4 py-2 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>

        {/* Projects 3D Device Showcase Grid */}
        {filteredProjects.length === 0 ? (
          <div className="p-12 text-center border border-white/5 rounded-2xl bg-white/[0.01]">
            <p className="text-sm text-zinc-400">
              No projects found matching the selected criteria.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-3 text-xs font-mono text-indigo-400 hover:underline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {filteredProjects.map((project) => {
              const techs = Array.isArray(project.technologies) ? project.technologies : [];
              const deviceType = project.deviceType || (project.category === 'Mobile' ? 'mobile' : project.category === 'SaaS' ? 'desktop' : 'laptop');

              return (
                <div
                  key={project.id}
                  className="group relative bg-[#0c0e15] border border-white/[0.08] hover:border-indigo-500/40 rounded-3xl p-6 sm:p-8 transition-all duration-300 flex flex-col justify-between shadow-2xl overflow-hidden"
                >
                  {/* Subtle Background Glow */}
                  <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-600/5 group-hover:bg-indigo-600/10 rounded-full blur-3xl pointer-events-none transition-all" />

                  <div>
                    {/* Top Meta Bar */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
                        <span className="text-indigo-400 font-semibold">{project.category || 'Web'}</span>
                        <span>·</span>
                        <span>{project.clientType || 'International Client'}</span>
                      </div>

                      {project.featured && (
                        <span className="text-[10px] font-mono uppercase tracking-wider bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full">
                          Featured
                        </span>
                      )}
                    </div>

                    {/* Interactive 3D Realistic Device Presentation */}
                    <div
                      className="cursor-pointer mb-6"
                      onClick={() => setActiveModalProject(project)}
                    >
                      <ProjectDevice
                        type={deviceType}
                        image={project.mainImage}
                        title={project.title}
                        className="py-2"
                      />
                    </div>

                    {/* Title */}
                    <h3
                      onClick={() => setActiveModalProject(project)}
                      className="text-2xl font-bold font-display text-white group-hover:text-indigo-200 transition-colors cursor-pointer mb-2"
                    >
                      {project.title}
                    </h3>

                    {/* Short Description */}
                    <p className="text-sm text-zinc-400 leading-relaxed mb-4">
                      {project.description}
                    </p>

                    {/* Technologies (Unboxed clean text) */}
                    <div className="text-xs font-mono text-indigo-300/90 leading-relaxed mb-6">
                      {techs.length > 0 ? techs.join(' · ') : 'Full-Stack'}
                    </div>
                  </div>

                  {/* Actions & Links */}
                  <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between">
                    <button
                      onClick={() => setActiveModalProject(project)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-white group-hover:text-indigo-400 transition-colors"
                    >
                      <span>Explore Case Study</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </button>

                    <div className="flex items-center gap-2">
                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open Live Preview"
                          className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="View Repository"
                          className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <Github className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cinematic 3D Case Study Modal */}
      <CaseStudyModal
        project={activeModalProject}
        onClose={() => setActiveModalProject(null)}
        onContactClick={handleContactClick}
      />
    </section>
  );
};
