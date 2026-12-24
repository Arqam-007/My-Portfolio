import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  ArrowUp,
  ArrowDown,
  AlertTriangle
} from 'lucide-react';
import { Service } from '../../types/index.ts';

interface AdminServicesProps {
  services: Service[];
  onSaveService: (service: Partial<Service>, id?: string) => Promise<void>;
  onDeleteService: (id: string) => Promise<void>;
}

export const AdminServices: React.FC<AdminServicesProps> = ({
  services,
  onSaveService,
  onDeleteService
}) => {
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [reorderingId, setReorderingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    icon: 'CheckSquare',
    technologies: '',
    displayOrder: 1,
    published: true
  });

  const sortedServices = [...services].sort(
    (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
  );

  const handleOpenCreate = () => {
    setEditingService(null);
    setFormData({
      title: '',
      description: '',
      icon: 'CheckSquare',
      technologies: 'Functional Checks, Documentation',
      displayOrder: sortedServices.length + 1,
      published: true
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (srv: Service) => {
    setEditingService(srv);
    setFormData({
      title: srv.title,
      description: srv.description,
      icon: srv.icon || 'CheckSquare',
      technologies: (srv.technologies || []).join(', '),
      displayOrder: srv.displayOrder ?? 1,
      published: srv.published !== undefined ? srv.published : true
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sortedServices.length) return;

    const current = sortedServices[index];
    const neighbor = sortedServices[targetIndex];
    const currentOrder = current.displayOrder ?? index + 1;
    const neighborOrder = neighbor.displayOrder ?? targetIndex + 1;

    try {
      setReorderingId(current.id);
      await Promise.all([
        onSaveService(
          { displayOrder: neighborOrder === currentOrder ? targetIndex + 1 : neighborOrder },
          current.id
        ),
        onSaveService(
          { displayOrder: neighborOrder === currentOrder ? index + 1 : currentOrder },
          neighbor.id
        )
      ]);
    } catch (err: any) {
      setError(err?.message || 'Failed to reorder services.');
    } finally {
      setReorderingId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Title and description are required.');
      return;
    }

    try {
      setSaving(true);
      await onSaveService(
        {
          title: formData.title.trim(),
          description: formData.description.trim(),
          icon: formData.icon,
          technologies: formData.technologies
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          displayOrder: Number(formData.displayOrder) || 1,
          published: formData.published
        },
        editingService?.id
      );
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err?.message || 'Failed to save service.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteService(id);
      setDeletingId(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to delete service.');
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-line)]">
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] mb-1.5">
            Portfolio Offerings
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            QA Services
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Add, edit, reorder, and control visibility for the QA services shown on your website.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="btn-lime inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add QA Service</span>
        </button>
      </div>

      {error && !isModalOpen && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sortedServices.map((srv, index) => (
          <div
            key={srv.id}
            className="editorial-card p-6 flex flex-col justify-between gap-4 hover:border-[var(--border-line)] transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  Icon: {srv.icon}
                </span>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-md ${
                      srv.published
                        ? 'bg-[#4B5E14]/12 text-[#4B5E14] font-semibold'
                        : 'bg-[var(--bg-secondary)] text-[var(--text-muted)]'
                    }`}
                  >
                    {srv.published ? 'Live' : 'Draft'}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">
                    #{srv.displayOrder}
                  </span>
                </div>
              </div>

              <h3 className="text-base font-display font-bold text-[var(--text-primary)] mb-2">
                {srv.title}
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4">
                {srv.description}
              </p>

              {(srv.technologies || []).length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {(srv.technologies || []).map((tag) => (
                    <span
                      key={tag}
                      className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[var(--bg-main)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleMove(index, 'up')}
                  disabled={index === 0 || reorderingId === srv.id}
                  aria-label={`Move ${srv.title} up`}
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] hover:bg-[var(--bg-secondary)] text-[var(--text-primary)] disabled:opacity-35"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(index, 'down')}
                  disabled={index === sortedServices.length - 1 || reorderingId === srv.id}
                  aria-label={`Move ${srv.title} down`}
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] hover:bg-[var(--bg-secondary)] text-[var(--text-primary)] disabled:opacity-35"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(srv)}
                  className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-secondary)]"
                  aria-label={`Edit ${srv.title}`}
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingId(srv.id)}
                  className="p-1.5 text-red-600 hover:text-red-700 rounded-lg hover:bg-red-50"
                  aria-label={`Delete ${srv.title}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14150F]/55 backdrop-blur-xs overflow-y-auto">
          <div className="editorial-card max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-3.5 border-b border-[var(--border-subtle)]">
              <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">
                {editingService ? 'Edit QA Service' : 'Add QA Service'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Service Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14] focus:ring-2 focus:ring-[#C8FF3D]/60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Icon Type
                  </label>
                  <select
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  >
                    <option value="CheckSquare">CheckSquare (Checklist)</option>
                    <option value="ClipboardCheck">ClipboardCheck (Functional)</option>
                    <option value="RefreshCw">RefreshCw (Smoke & Regression)</option>
                    <option value="Compass">Compass (Exploratory)</option>
                    <option value="FileText">FileText (Test Case Design)</option>
                    <option value="Layout">Layout (UI & Usability)</option>
                    <option value="Bug">Bug (Bug Reporting)</option>
                    <option value="Send">Send (API Testing)</option>
                    <option value="ShieldCheck">ShieldCheck (Quality)</option>
                    <option value="Search">Search (Review)</option>
                  </select>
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
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Focus Tags (Comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.technologies}
                  onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                  placeholder="Requirements Verification, Edge Cases"
                  className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                />
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={formData.published}
                  onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                  className="rounded border-[var(--border-line)] accent-[#4B5E14] w-4 h-4"
                />
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  Visible on public website
                </span>
              </label>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-lime px-5 py-2 rounded-xl text-xs disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Service'}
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
                Delete Service
              </h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Are you sure you want to delete this QA service from your portfolio?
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
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
