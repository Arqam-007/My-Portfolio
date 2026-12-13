import React, { useState, useRef } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
  Search,
  Check,
  X,
  AlertTriangle,
  Layers,
  Sparkles,
  Upload,
  Image as ImageIcon,
  Loader2
} from 'lucide-react';
import { Project } from '../../types/index.ts';
import { api } from '../../services/api.ts';

interface AdminProjectsProps {
  projects: Project[];
  onSaveProject: (project: Partial<Project>, id?: string) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
}

export const AdminProjects: React.FC<AdminProjectsProps> = ({
  projects,
  onSaveProject,
  onDeleteProject
}) => {
  const [search, setSearch] = useState('');
  const [editingProject, setEditingProject] = useState<Partial<Project> | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadingMainImage, setUploadingMainImage] = useState(false);
  const [uploadingGalleryImage, setUploadingGalleryImage] = useState(false);

  const mainFileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);

  // Form states
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: 'Web',
    clientType: '',
    description: '',
    technologies: '',
    mainImage: '',
    gallery: '',
    features: '',
    challenge: '',
    solution: '',
    results: '',
    demoUrl: '',
    githubUrl: '',
    featured: false,
    published: true,
    displayOrder: 1
  });

  const filtered = projects.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.technologies.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  const handleOpenCreate = () => {
    setEditingProject(null);
    setFormData({
      title: '',
      slug: '',
      category: 'Web',
      clientType: 'International Client',
      description: '',
      technologies: 'React, Node.js, TypeScript, Tailwind CSS',
      mainImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
      gallery: '',
      features: 'Full-stack application architecture\nReal-time events synchronization\nSecure authentication and payment release',
      challenge: 'Handling low latency data synchronization and multi-currency transactions.',
      solution: 'Architected event-driven microservice endpoints with transactional database persistence.',
      results: 'Increased processing throughput by 300% and reduced page load times to under 1.2s.',
      demoUrl: '',
      githubUrl: '',
      featured: false,
      published: true,
      displayOrder: projects.length + 1
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (project: Project) => {
    setEditingProject(project);
    setFormData({
      title: project.title,
      slug: project.slug,
      category: project.category,
      clientType: project.clientType || '',
      description: project.description,
      technologies: project.technologies.join(', '),
      mainImage: project.mainImage,
      gallery: (project.gallery || []).join('\n'),
      features: (project.features || []).join('\n'),
      challenge: project.challenge || '',
      solution: project.solution || '',
      results: project.results || '',
      demoUrl: project.demoUrl || '',
      githubUrl: project.githubUrl || '',
      featured: !!project.featured,
      published: project.published !== undefined ? project.published : true,
      displayOrder: project.displayOrder ?? 1
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Title and Description are required.');
      return;
    }

    try {
      setSaving(true);
      const payload: Partial<Project> = {
        title: formData.title.trim(),
        slug: formData.slug.trim(),
        category: formData.category,
        clientType: formData.clientType.trim(),
        description: formData.description.trim(),
        technologies: formData.technologies.split(',').map((s) => s.trim()).filter(Boolean),
        mainImage: formData.mainImage.trim(),
        gallery: formData.gallery.split('\n').map((s) => s.trim()).filter(Boolean),
        features: formData.features.split('\n').map((s) => s.trim()).filter(Boolean),
        challenge: formData.challenge.trim(),
        solution: formData.solution.trim(),
        results: formData.results.trim(),
        demoUrl: formData.demoUrl.trim(),
        githubUrl: formData.githubUrl.trim(),
        featured: formData.featured,
        published: formData.published,
        displayOrder: Number(formData.displayOrder) || 1
      };

      await onSaveProject(payload, editingProject?.id);
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err.message || 'Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteProject(id);
      setDeletingId(null);
    } catch (err: any) {
      console.error('Delete project failed:', err);
      setError(err?.message || 'Failed to delete project');
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-bold font-display text-white">Project Showcase Manager</h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Create, update, reorder and publish case studies in real-time.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Filter by name, category or tech..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white/[0.03] border border-white/10 rounded-lg pl-9 pr-4 py-2 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
        />
      </div>

      {/* Projects Table */}
      <div className="border border-white/10 rounded-xl overflow-hidden bg-[#0c0e15]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.02] border-b border-white/10 text-zinc-400 font-mono uppercase">
              <tr>
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Client Type</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((proj) => (
                <tr key={proj.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-4 font-mono text-zinc-400 tabular-nums">
                    #{proj.displayOrder}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={proj.mainImage}
                        alt={proj.title}
                        className="w-10 h-8 object-cover rounded bg-black shrink-0 border border-white/10"
                      />
                      <div>
                        <div className="font-semibold text-white flex items-center gap-2">
                          <span>{proj.title}</span>
                          {proj.featured && (
                            <span className="text-[10px] font-mono text-indigo-300 bg-indigo-900/40 px-1 rounded">
                              Featured
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono text-zinc-400 truncate max-w-xs">
                          {proj.technologies.slice(0, 3).join(', ')}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono text-zinc-300">{proj.category}</td>
                  <td className="py-3 px-4 text-zinc-400">{proj.clientType}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono ${
                        proj.published
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {proj.published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenEdit(proj)}
                        className="p-1.5 text-zinc-400 hover:text-white rounded hover:bg-white/10"
                        title="Edit project"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeletingId(proj.id)}
                        className="p-1.5 text-red-400 hover:text-red-300 rounded hover:bg-red-950/20"
                        title="Delete project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#0e111a] border border-white/10 rounded-2xl max-w-3xl w-full p-6 sm:p-8 my-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
              <h2 className="text-xl font-bold font-display text-white">
                {editingProject ? 'Edit Project' : 'Add New Project'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-white rounded hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-red-300 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-zinc-300 mb-1">Project Title *</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-mono text-zinc-300 mb-1">URL Slug</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="e.g. urlaubi"
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono text-zinc-300 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-[#12151f] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Web">Web</option>
                    <option value="Mobile">Mobile</option>
                    <option value="Backend">Backend</option>
                    <option value="SaaS">SaaS</option>
                    <option value="DevOps">DevOps</option>
                    <option value="AI">AI</option>
                    <option value="E-commerce">E-commerce</option>
                    <option value="Unity">Unity</option>
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-zinc-300 mb-1">Client / Business Type</label>
                  <input
                    type="text"
                    value={formData.clientType}
                    onChange={(e) => setFormData({ ...formData, clientType: e.target.value })}
                    placeholder="e.g. European Logistics Startup"
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-mono text-zinc-300 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-zinc-300 mb-1">Short Description *</label>
                <textarea
                  rows={2}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-mono text-zinc-300 mb-1">
                  Technologies (Comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.technologies}
                  onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                  placeholder="React, Next.js, Node.js, MongoDB, Tailwind CSS"
                  className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-zinc-300 mb-1">Main Image URL</label>
                  <input
                    type="url"
                    value={formData.mainImage}
                    onChange={(e) => setFormData({ ...formData, mainImage: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-mono text-zinc-300 mb-1">
                    Live Demo URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.demoUrl}
                    onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-zinc-300 mb-1">
                    GitHub URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.githubUrl}
                    onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-mono text-zinc-300 mb-1">
                    Gallery Screenshots (One URL per line)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.gallery}
                    onChange={(e) => setFormData({ ...formData, gallery: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Case Study Details */}
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
                <div className="font-semibold text-white font-mono text-xs">
                  Case Study Deep-Dive Fields
                </div>

                <div>
                  <label className="block font-mono text-zinc-400 mb-1">
                    Key Features (One feature per line)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.features}
                    onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-zinc-400 mb-1">The Challenge</label>
                    <textarea
                      rows={2}
                      value={formData.challenge}
                      onChange={(e) => setFormData({ ...formData, challenge: e.target.value })}
                      className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-zinc-400 mb-1">The Solution</label>
                    <textarea
                      rows={2}
                      value={formData.solution}
                      onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                      className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-zinc-400 mb-1">Results & Outcomes</label>
                  <textarea
                    rows={2}
                    value={formData.results}
                    onChange={(e) => setFormData({ ...formData, results: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="rounded bg-zinc-800 border-white/20 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-zinc-200">Featured on Top</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                    className="rounded bg-zinc-800 border-white/20 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-zinc-200">Published Live</span>
                </label>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#10131d] border border-white/10 rounded-xl max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-base font-bold text-white">Delete Project</h3>
            </div>
            <p className="text-xs text-zinc-400">
              Are you sure you want to permanently delete this project? This change cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="px-3.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
                className="px-4 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-semibold text-white"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
