import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, Star, MessageSquare, AlertTriangle } from 'lucide-react';
import { Testimonial } from '../../types/index.ts';

interface AdminTestimonialsProps {
  testimonials: Testimonial[];
  onSaveTestimonial: (test: Partial<Testimonial>, id?: string) => Promise<void>;
  onDeleteTestimonial: (id: string) => Promise<void>;
}

export const AdminTestimonials: React.FC<AdminTestimonialsProps> = ({
  testimonials,
  onSaveTestimonial,
  onDeleteTestimonial
}) => {
  const [editingTestimonial, setEditingTestimonial] = useState<Testimonial | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    clientName: '',
    position: '',
    company: '',
    testimonial: '',
    avatar: '',
    rating: 5,
    platform: 'Direct Reference',
    published: true,
    displayOrder: 1
  });

  const handleOpenCreate = () => {
    setEditingTestimonial(null);
    setFormData({
      clientName: '',
      position: '',
      company: '',
      testimonial: '',
      avatar: '',
      rating: 5,
      platform: 'Direct Reference',
      published: true,
      displayOrder: testimonials.length + 1
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (t: Testimonial) => {
    setEditingTestimonial(t);
    setFormData({
      clientName: t.clientName,
      position: t.position || '',
      company: t.company || '',
      testimonial: t.testimonial,
      avatar: t.avatar || '',
      rating: t.rating ?? 5,
      platform: t.platform || 'Direct Reference',
      published: t.published !== undefined ? t.published : true,
      displayOrder: t.displayOrder ?? 1
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientName.trim() || !formData.testimonial.trim()) {
      setError('Name and reference quote are required.');
      return;
    }

    try {
      setSaving(true);
      await onSaveTestimonial(
        {
          clientName: formData.clientName.trim(),
          position: formData.position.trim(),
          company: formData.company.trim(),
          testimonial: formData.testimonial.trim(),
          avatar: formData.avatar.trim(),
          rating: Number(formData.rating) || 5,
          platform: formData.platform.trim(),
          published: formData.published,
          displayOrder: Number(formData.displayOrder) || 1
        },
        editingTestimonial?.id
      );
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err?.message || 'Failed to save reference.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteTestimonial(id);
      setDeletingId(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to delete reference.');
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-line)]">
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] mb-1.5">
            Optional Endorsements
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            References
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Add real mentor, teammate, or client references when available. Never fabricate endorsements.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="btn-lime inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Reference</span>
        </button>
      </div>

      {error && !isModalOpen && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs">
          {error}
        </div>
      )}

      {testimonials.length === 0 ? (
        <div className="editorial-card p-12 text-center space-y-2.5">
          <MessageSquare className="w-8 h-8 text-[var(--text-muted)] mx-auto" />
          <div className="text-sm font-display font-semibold text-[var(--text-primary)]">
            No references added yet
          </div>
          <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
            Only add genuine feedback from colleagues, supervisors, or clients.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="editorial-card p-6 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-0.5 text-[#4B5E14]">
                    {[...Array(t.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#4B5E14] text-[#4B5E14]" />
                    ))}
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-md ${
                      t.published
                        ? 'bg-[#4B5E14]/12 text-[#4B5E14] font-semibold'
                        : 'bg-[var(--bg-secondary)] text-[var(--text-muted)]'
                    }`}
                  >
                    {t.published ? 'Visible' : 'Hidden'}
                  </span>
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed mb-4 italic">
                  "{t.testimonial}"
                </p>

                <div className="flex items-center gap-3 pt-3 border-t border-[var(--border-subtle)]">
                  {t.avatar && (
                    <img
                      src={t.avatar}
                      alt={t.clientName}
                      className="w-8 h-8 rounded-full object-cover border border-[var(--border-line)]"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {t.clientName}
                    </div>
                    <div className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                      {t.position} {t.company && `· ${t.company}`}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(t)}
                  className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-secondary)]"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingId(t.id)}
                  className="p-1.5 text-red-600 hover:text-red-700 rounded-lg hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14150F]/55 backdrop-blur-xs overflow-y-auto">
          <div className="editorial-card max-w-lg w-full p-6 sm:p-7 space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">
                {editingTestimonial ? 'Edit Reference' : 'Add Reference'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-secondary)]"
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                    Role / Position
                  </label>
                  <input
                    type="text"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                    Team / Organization
                  </label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                    Source Label
                  </label>
                  <input
                    type="text"
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                  Reference Quote *
                </label>
                <textarea
                  rows={4}
                  required
                  value={formData.testimonial}
                  onChange={(e) => setFormData({ ...formData, testimonial: e.target.value })}
                  className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl p-3 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                    Avatar URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.avatar}
                    onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1">
                    Rating (1-5)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.published}
                  onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                  className="rounded border-[var(--border-line)] accent-[#4B5E14] w-4 h-4"
                />
                <span className="text-xs font-medium text-[var(--text-primary)]">
                  Visible publicly
                </span>
              </label>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-lime px-5 py-2 rounded-xl text-xs disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Reference'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14150F]/55 backdrop-blur-xs">
          <div className="editorial-card max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <h3 className="text-base font-display font-bold text-[var(--text-primary)]">
                Delete Reference
              </h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Are you sure you want to delete this reference?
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
