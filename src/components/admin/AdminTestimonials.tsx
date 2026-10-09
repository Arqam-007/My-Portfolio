import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, Star } from 'lucide-react';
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
    platform: 'Fiverr Client',
    published: true,
    displayOrder: 1
  });

  const handleOpenCreate = () => {
    setEditingTestimonial(null);
    setFormData({
      clientName: '',
      position: 'Founder',
      company: '',
      testimonial: '',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      rating: 5,
      platform: 'Fiverr Client',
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
      platform: t.platform || 'Fiverr Client',
      published: t.published !== undefined ? t.published : true,
      displayOrder: t.displayOrder ?? 1
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.clientName.trim() || !formData.testimonial.trim()) {
      setError('Client name and testimonial content are required.');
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
      setError(err.message || 'Failed to save testimonial');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteTestimonial(id);
      setDeletingId(null);
    } catch (err: any) {
      console.error('Delete testimonial error:', err);
      setError(err?.message || 'Failed to delete testimonial');
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-bold font-display text-white">Client Testimonials</h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Manage real client recommendations and reviews.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Testimonial</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {testimonials.map((t) => (
          <div
            key={t.id}
            className="p-6 rounded-xl bg-[#0c0e15] border border-white/10 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(t.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                    t.published ? 'text-emerald-400 bg-emerald-500/10' : 'text-zinc-500'
                  }`}
                >
                  {t.published ? 'Live' : 'Draft'}
                </span>
              </div>

              <p className="text-xs text-zinc-300 leading-relaxed mb-4 italic">
                "{t.testimonial}"
              </p>

              <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                {t.avatar && (
                  <img
                    src={t.avatar}
                    alt={t.clientName}
                    className="w-8 h-8 rounded-full object-cover border border-white/10"
                  />
                )}
                <div>
                  <div className="text-xs font-semibold text-white">{t.clientName}</div>
                  <div className="text-[11px] font-mono text-zinc-400">
                    {t.position} {t.company && `· ${t.company}`}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-2 mt-4">
              <button
                onClick={() => handleOpenEdit(t)}
                className="p-1.5 text-zinc-400 hover:text-white rounded hover:bg-white/10"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDeletingId(t.id)}
                className="p-1.5 text-red-400 hover:text-red-300 rounded hover:bg-red-950/20"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0e111a] border border-white/10 rounded-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold font-display text-white">
                {editingTestimonial ? 'Edit Testimonial' : 'Add Testimonial'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && <div className="text-xs text-red-400 bg-red-950/30 p-2 rounded">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-zinc-300 mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.clientName}
                    onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-mono text-zinc-300 mb-1">Position / Role</label>
                  <input
                    type="text"
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="e.g. Founder & CTO"
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-zinc-300 mb-1">Company / Location</label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g. NovaLogistics (UK)"
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-mono text-zinc-300 mb-1">Platform Tag</label>
                  <input
                    type="text"
                    value={formData.platform}
                    onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                    placeholder="e.g. Fiverr Client"
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-zinc-300 mb-1">Testimonial Quote *</label>
                <textarea
                  rows={4}
                  required
                  value={formData.testimonial}
                  onChange={(e) => setFormData({ ...formData, testimonial: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-zinc-300 mb-1">Avatar Image URL</label>
                  <input
                    type="url"
                    value={formData.avatar}
                    onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-mono text-zinc-300 mb-1">Rating (1-5)</label>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
                    className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="testPub"
                  checked={formData.published}
                  onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                />
                <label htmlFor="testPub" className="text-zinc-300">
                  Visible publicly
                </label>
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
                >
                  {saving ? 'Saving...' : 'Save Testimonial'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#10131d] border border-white/10 rounded-xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Delete Testimonial</h3>
            <p className="text-xs text-zinc-400">Are you sure you want to delete this testimonial?</p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                className="px-3 py-1.5 rounded-lg bg-white/5 text-xs text-zinc-300"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
                className="px-4 py-1.5 rounded-lg bg-red-600 text-xs font-semibold text-white"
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
