import React, { useState, useRef } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  AlertTriangle,
  Upload,
  Loader2,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon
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
  const [reorderingId, setReorderingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploadingMainImage, setUploadingMainImage] = useState(false);
  const [uploadingGalleryImage, setUploadingGalleryImage] = useState(false);

  const mainFileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: 'Functional Testing',
    clientType: 'QA Practice Project',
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

  const sortedProjects = [...projects].sort(
    (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
  );

  const filtered = sortedProjects.filter(
    (p) =>
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      (p.technologies || []).some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  const handleOpenCreate = () => {
    setEditingProject(null);
    setFormData({
      title: '',
      slug: '',
      category: 'Functional Testing',
      clientType: 'QA Practice Project',
      description: '',
      technologies: 'Google Sheets, Jira, Chrome DevTools',
      mainImage: '/assets/qa-exploratory-testing.jpg',
      gallery: '',
      features: '',
      challenge: '',
      solution: '',
      results: '',
      demoUrl: '',
      githubUrl: '',
      featured: false,
      published: true,
      displayOrder: sortedProjects.length + 1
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
      clientType: project.clientType || 'QA Practice Project',
      description: project.description,
      technologies: (project.technologies || []).join(', '),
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

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') resolve(reader.result);
        else reject(new Error('Could not read image file.'));
      };
      reader.onerror = () => reject(new Error('Failed to read selected image file.'));
      reader.readAsDataURL(file);
    });

  const handleUploadImage = async (file: File, target: 'main' | 'gallery') => {
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, or WEBP).');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError('Image must be 12MB or smaller.');
      return;
    }

    setError(null);
    if (target === 'main') setUploadingMainImage(true);
    else setUploadingGalleryImage(true);

    try {
      const dataUrl = await readFileAsDataUrl(file);
      const res = await api.uploadProjectImage(dataUrl, formData.title || 'qa-project');
      const uploadedUrl = res.imageUrl;

      if (target === 'main') {
        setFormData((prev) => ({ ...prev, mainImage: uploadedUrl }));
      } else {
        setFormData((prev) => ({
          ...prev,
          gallery: prev.gallery.trim() ? `${prev.gallery.trim()}\n${uploadedUrl}` : uploadedUrl
        }));
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to upload project image.');
    } finally {
      if (target === 'main') setUploadingMainImage(false);
      else setUploadingGalleryImage(false);
    }
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    if (search.trim()) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sortedProjects.length) return;

    const current = sortedProjects[index];
    const neighbor = sortedProjects[targetIndex];
    const currentOrder = current.displayOrder ?? index + 1;
    const neighborOrder = neighbor.displayOrder ?? targetIndex + 1;

    try {
      setReorderingId(current.id);
      await Promise.all([
        onSaveProject(
          { displayOrder: neighborOrder === currentOrder ? targetIndex + 1 : neighborOrder },
          current.id
        ),
        onSaveProject(
          { displayOrder: neighborOrder === currentOrder ? index + 1 : currentOrder },
          neighbor.id
        )
      ]);
    } catch (err: any) {
      setError(err?.message || 'Failed to reorder projects.');
    } finally {
      setReorderingId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Title and description are required.');
      return;
    }

    try {
      setSaving(true);
      const payload: Partial<Project> = {
        title: formData.title.trim(),
        slug: formData.slug.trim(),
        category: formData.category,
        clientType: formData.clientType.trim() || 'QA Practice Project',
        description: formData.description.trim(),
        technologies: formData.technologies
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        mainImage: formData.mainImage.trim(),
        gallery: formData.gallery
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        features: formData.features
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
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
      setError(err?.message || 'Failed to save project.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteProject(id);
      setDeletingId(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to delete project.');
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-line)]">
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] mb-1.5">
            Portfolio Case Work
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            QA Practice Projects
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Add, edit, upload screenshots, reorder, and publish your QA practice testing projects.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="btn-lime inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Practice Project</span>
        </button>
      </div>

      {error && !isModalOpen && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs">
          {error}
        </div>
      )}

      {/* Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-md w-full">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by title, testing category, or tool..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-xl pl-10 pr-4 py-2.5 text-xs font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/75 focus:outline-none focus:border-[#4B5E14] focus:ring-2 focus:ring-[#C8FF3D]/50"
          />
        </div>
        {search.trim() && (
          <span className="text-[11px] font-mono text-[var(--text-muted)]">
            Clear search to reorder items
          </span>
        )}
      </div>

      {/* Table */}
      <div className="editorial-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-secondary)]/60 border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-mono uppercase text-[11px]">
              <tr>
                <th className="py-3.5 px-4">Order</th>
                <th className="py-3.5 px-4">Project</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Type Label</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[var(--text-muted)] font-mono">
                    No matching QA practice projects found.
                  </td>
                </tr>
              ) : (
                filtered.map((proj, index) => (
                  <tr key={proj.id} className="hover:bg-[var(--bg-main)]/65 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[var(--text-muted)] w-6 tabular-nums">
                          #{proj.displayOrder}
                        </span>
                        {!search.trim() && (
                          <div className="flex flex-col gap-0.5">
                            <button
                              type="button"
                              onClick={() => handleMove(index, 'up')}
                              disabled={index === 0 || reorderingId === proj.id}
                              aria-label={`Move ${proj.title} up`}
                              className="p-0.5 rounded hover:bg-[var(--bg-secondary)] disabled:opacity-30"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMove(index, 'down')}
                              disabled={index === sortedProjects.length - 1 || reorderingId === proj.id}
                              aria-label={`Move ${proj.title} down`}
                              className="p-0.5 rounded hover:bg-[var(--bg-secondary)] disabled:opacity-30"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {proj.mainImage ? (
                          <img
                            src={proj.mainImage}
                            alt={proj.title}
                            className="w-14 h-10 object-cover rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex items-center justify-center shrink-0">
                            <ImageIcon className="w-4 h-4 text-[var(--text-muted)]" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-display font-bold text-[var(--text-primary)] flex items-center gap-2 flex-wrap">
                            <span>{proj.title}</span>
                            {proj.featured && (
                              <span className="text-[10px] font-mono bg-[var(--accent-lime)] text-[#14150F] px-1.5 py-0.5 rounded font-semibold">
                                Featured
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-[var(--text-muted)] truncate max-w-xs mt-0.5">
                            {(proj.technologies || []).join(', ')}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[var(--text-secondary)]">
                      {proj.category}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--text-muted)]">{proj.clientType}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[10px] font-mono ${
                          proj.published
                            ? 'bg-[#4B5E14]/12 text-[#4B5E14] font-semibold'
                            : 'bg-[var(--bg-secondary)] text-[var(--text-muted)]'
                        }`}
                      >
                        {proj.published ? 'Published' : 'Draft'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(proj)}
                          className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-secondary)]"
                          title="Edit project"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingId(proj.id)}
                          className="p-1.5 text-red-600 hover:text-red-700 rounded-lg hover:bg-red-50"
                          title="Delete project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14150F]/55 backdrop-blur-xs overflow-y-auto">
          <div className="editorial-card max-w-3xl w-full p-6 sm:p-8 my-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[var(--border-subtle)] mb-6">
              <div>
                <h2 className="text-xl font-display font-bold text-[var(--text-primary)]">
                  {editingProject ? 'Edit QA Practice Project' : 'Add QA Practice Project'}
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  Updates sync immediately with your public Projects section.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-secondary)]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="e.g. ecommerce-website-testing"
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Testing Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  >
                    <option value="Functional Testing">Functional Testing</option>
                    <option value="Validation Testing">Validation Testing</option>
                    <option value="Exploratory Testing">Exploratory Testing</option>
                    <option value="UI & Usability Testing">UI & Usability Testing</option>
                    <option value="Regression Testing">Regression Testing</option>
                    <option value="Smoke Testing">Smoke Testing</option>
                    <option value="Basic API Testing">Basic API Testing</option>
                    <option value="QA Practice">QA Practice</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Project Label
                  </label>
                  <input
                    type="text"
                    value={formData.clientType}
                    onChange={(e) => setFormData({ ...formData, clientType: e.target.value })}
                    placeholder="QA Practice Project"
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.displayOrder}
                    onChange={(e) =>
                      setFormData({ ...formData, displayOrder: Number(e.target.value) })
                    }
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Project Summary *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Tools Used (Comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.technologies}
                  onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                  placeholder="Google Sheets, Jira, Chrome DevTools, Postman"
                  className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                />
              </div>

              {/* Cover Image + Real File Upload */}
              <div className="p-4 rounded-2xl bg-[var(--bg-main)]/75 border border-[var(--border-subtle)] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                    Cover Image (Path, URL, or Upload)
                  </label>
                  <button
                    type="button"
                    disabled={uploadingMainImage}
                    onClick={() => mainFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#14150F] text-[var(--accent-lime)] text-[11px] font-medium disabled:opacity-50"
                  >
                    {uploadingMainImage ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{uploadingMainImage ? 'Uploading...' : 'Upload Image'}</span>
                  </button>
                  <input
                    ref={mainFileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/jpg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadImage(file, 'main');
                      e.target.value = '';
                    }}
                  />
                </div>
                <div className="flex items-center gap-3">
                  {formData.mainImage && (
                    <img
                      src={formData.mainImage}
                      alt="Cover preview"
                      className="w-20 h-14 object-cover rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] shrink-0"
                    />
                  )}
                  <input
                    type="text"
                    value={formData.mainImage}
                    onChange={(e) => setFormData({ ...formData, mainImage: e.target.value })}
                    placeholder="/assets/qa-ecommerce-testing.jpg or https://..."
                    className="flex-1 bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[#4B5E14]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Sample Sheet / Demo Link (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.demoUrl}
                    onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Repository / Document Link (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.githubUrl}
                    onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)]">
                    Gallery Images (One path/URL per line)
                  </label>
                  <button
                    type="button"
                    disabled={uploadingGalleryImage}
                    onClick={() => galleryFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-line)] bg-[var(--bg-surface)] hover:bg-[var(--bg-secondary)] text-[11px] font-medium text-[var(--text-primary)] disabled:opacity-50"
                  >
                    {uploadingGalleryImage ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Upload className="w-3 h-3" />
                    )}
                    <span>{uploadingGalleryImage ? 'Uploading...' : 'Add Screenshot'}</span>
                  </button>
                  <input
                    ref={galleryFileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/jpg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleUploadImage(file, 'gallery');
                      e.target.value = '';
                    }}
                  />
                </div>
                <textarea
                  rows={2}
                  value={formData.gallery}
                  onChange={(e) => setFormData({ ...formData, gallery: e.target.value })}
                  className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                />
              </div>

              {/* QA Testing Details */}
              <div className="p-4 rounded-2xl bg-[var(--bg-main)]/75 border border-[var(--border-subtle)] space-y-3.5">
                <div className="font-display font-bold text-[var(--text-primary)] text-sm">
                  QA Testing Deep-Dive Details
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Key Test Scenarios & Coverage (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={formData.features}
                    onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                    className="w-full bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-xl px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#4B5E14]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
                      Testing Focus
                    </label>
                    <textarea
                      rows={2}
                      value={formData.challenge}
                      onChange={(e) => setFormData({ ...formData, challenge: e.target.value })}
                      className="w-full bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-xl px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#4B5E14]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
                      Testing Approach
                    </label>
                    <textarea
                      rows={2}
                      value={formData.solution}
                      onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                      className="w-full bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-xl px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#4B5E14]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Practice Deliverables
                  </label>
                  <textarea
                    rows={2}
                    value={formData.results}
                    onChange={(e) => setFormData({ ...formData, results: e.target.value })}
                    className="w-full bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-xl px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[#4B5E14]"
                  />
                </div>
              </div>

              {/* Toggles */}
              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                    className="rounded border-[var(--border-line)] accent-[#4B5E14] w-4 h-4"
                  />
                  <span className="font-medium text-[var(--text-primary)]">Featured project</span>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.published}
                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                    className="rounded border-[var(--border-line)] accent-[#4B5E14] w-4 h-4"
                  />
                  <span className="font-medium text-[var(--text-primary)]">Published live</span>
                </label>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingMainImage || uploadingGalleryImage}
                  className="btn-lime px-5 py-2 rounded-xl text-xs disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14150F]/55 backdrop-blur-xs">
          <div className="editorial-card max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <h3 className="text-base font-display font-bold text-[var(--text-primary)]">
                Delete Practice Project
              </h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Are you sure you want to permanently delete this project? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="px-3.5 py-2 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deletingId)}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-semibold text-white"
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
