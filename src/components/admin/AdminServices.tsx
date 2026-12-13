import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, AlertTriangle, Briefcase } from 'lucide-react';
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
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    icon: 'Globe',
    technologies: '',
    displayOrder: 1,
    published: true
  });

  const handleOpenCreate = () => {
    setEditingService(null);
    setFormData({
      title: '',
      description: '',
      icon: 'Globe',
      technologies: 'React, Node.js, TypeScript',
      displayOrder: services.length + 1,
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
      icon: srv.icon || 'Globe',
      technologies: (srv.technologies || []).join(', '),
      displayOrder: srv.displayOrder ?? 1,
      published: srv.published !== undefined ? srv.published : true
    });
    setError(null);
    setIsModalOpen(true);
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
          technologies: formData.technologies.split(',').map((s) => s.trim()).filter(Boolean),
          displayOrder: Number(formData.displayOrder) || 1,
          published: formData.published
        },
        editingService?.id
      );
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err.message || 'Failed to save service');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteService(id);
      setDeletingId(null);
    } catch (err: any) {
      console.error('Delete service error:', err);
      setError(err?.message || 'Failed to delete service');
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-bold font-display text-white">Services & Offerings</h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Manage public engineering capabilities and core technology stacks.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((srv) => (
          <div
            key={srv.id}
            className="p-6 rounded-xl bg-[#0c0e15] border border-white/10 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono text-indigo-400">Icon: {srv.icon}</span>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded ${
                      srv.published ? 'text-emerald-400 bg-emerald-500/10' : 'text-zinc-500'
                    }`}
                  >
                    {srv.published ? 'Live' : 'Draft'}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-500">#{srv.displayOrder}</span>
                </div>
              </div>

              <h3 className="text-lg font-bold font-display text-white mb-2">{srv.title}</h3>
              <p className="text-xs text-zinc-400 leading-relaxed mb-4">{srv.description}</p>
              <div className="text-[11px] font-mono text-indigo-300">
                {(srv.technologies || []).join(' · ')}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-2 mt-4">
              <button
                onClick={() => handleOpenEdit(srv)}
                className="p-1.5 text-zinc-400 hover:text-white rounded hover:bg-white/10"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDeletingId(srv.id)}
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
                {editingService ? 'Edit Service' : 'Add New Service'}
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
              <div>
                <label className="block font-mono text-zinc-300 mb-1">Service Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-zinc-300 mb-1">Icon Type</label>
                  <select
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="w-full bg-[#12151f] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Globe">Globe (Web)</option>
                    <option value="Smartphone">Smartphone (Mobile)</option>
                    <option value="Server">Server (Backend & APIs)</option>
                    <option value="Cloud">Cloud (DevOps)</option>
                    <option value="Cpu">Cpu (AI)</option>
                    <option value="Gamepad2">Gamepad2 (Game Development)</option>
                    <option value="Code2">Code2 (Custom Software)</option>
                  </select>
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
                <label className="block font-mono text-zinc-300 mb-1">Description *</label>
                <textarea
                  rows={3}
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
                  className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="srvPub"
                  checked={formData.published}
                  onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                />
                <label htmlFor="srvPub" className="text-zinc-300">
                  Visible on public website
                </label>
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold"
                >
                  {saving ? 'Saving...' : 'Save Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#10131d] border border-white/10 rounded-xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Delete Service</h3>
            <p className="text-xs text-zinc-400">Are you sure you want to delete this service?</p>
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
