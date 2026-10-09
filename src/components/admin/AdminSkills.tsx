import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, Cpu } from 'lucide-react';
import { Skill } from '../../types/index.ts';

interface AdminSkillsProps {
  skills: Skill[];
  onSaveSkill: (skill: Partial<Skill>, id?: string) => Promise<void>;
  onDeleteSkill: (id: string) => Promise<void>;
}

export const AdminSkills: React.FC<AdminSkillsProps> = ({
  skills,
  onSaveSkill,
  onDeleteSkill
}) => {
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Frontend' as Skill['category'],
    level: 90,
    displayOrder: 1
  });

  const handleOpenCreate = () => {
    setEditingSkill(null);
    setFormData({
      name: '',
      category: 'Frontend',
      level: 90,
      displayOrder: skills.length + 1
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (skill: Skill) => {
    setEditingSkill(skill);
    setFormData({
      name: skill.name,
      category: skill.category,
      level: skill.level,
      displayOrder: skill.displayOrder ?? 1
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Skill name is required.');
      return;
    }

    try {
      setSaving(true);
      await onSaveSkill(
        {
          name: formData.name.trim(),
          category: formData.category,
          level: Number(formData.level),
          displayOrder: Number(formData.displayOrder)
        },
        editingSkill?.id
      );
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err.message || 'Failed to save skill');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteSkill(id);
      setDeletingId(null);
    } catch (err: any) {
      console.error('Delete skill error:', err);
      setError(err?.message || 'Failed to delete skill');
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-bold font-display text-white">Skills & Technologies</h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Configure technical proficiencies and categorized stacks.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Skill</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map((skill) => (
          <div
            key={skill.id}
            className="p-4 rounded-xl bg-[#0c0e15] border border-white/10 flex items-center justify-between"
          >
            <div className="space-y-1">
              <div className="text-sm font-semibold text-white">{skill.name}</div>
              <div className="text-xs font-mono text-zinc-400">
                {skill.category} · {skill.level}%
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleOpenEdit(skill)}
                className="p-1.5 text-zinc-400 hover:text-white rounded hover:bg-white/10"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setDeletingId(skill.id)}
                className="p-1.5 text-red-400 hover:text-red-300 rounded hover:bg-red-950/20"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0e111a] border border-white/10 rounded-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold font-display text-white">
                {editingSkill ? 'Edit Skill' : 'Add Skill'}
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
                <label className="block font-mono text-zinc-300 mb-1">Skill Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Next.js"
                  className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-mono text-zinc-300 mb-1">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value as Skill['category'] })
                  }
                  className="w-full bg-[#12151f] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="Frontend">Frontend</option>
                  <option value="Mobile">Mobile</option>
                  <option value="Backend">Backend</option>
                  <option value="Database">Database</option>
                  <option value="DevOps">DevOps</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between font-mono text-zinc-300 mb-1">
                  <span>Proficiency Level</span>
                  <span>{formData.level}%</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="100"
                  value={formData.level}
                  onChange={(e) => setFormData({ ...formData, level: Number(e.target.value) })}
                  className="w-full"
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
                  {saving ? 'Saving...' : 'Save Skill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#10131d] border border-white/10 rounded-xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Delete Skill</h3>
            <p className="text-xs text-zinc-400">Are you sure you want to delete this skill?</p>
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
