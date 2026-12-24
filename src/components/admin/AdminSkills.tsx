import React, { useState } from 'react';
import { Plus, Pencil, Trash2, X, Search, AlertTriangle } from 'lucide-react';
import { Skill } from '../../types/index.ts';

interface AdminSkillsProps {
  skills: Skill[];
  onSaveSkill: (skill: Partial<Skill>, id?: string) => Promise<void>;
  onDeleteSkill: (id: string) => Promise<void>;
}

const SKILL_CATEGORIES: Skill['category'][] = [
  'Core Testing',
  'Test Design & Coverage',
  'Quality & Reporting',
  'API & Documentation',
  'Other'
];

export const AdminSkills: React.FC<AdminSkillsProps> = ({
  skills,
  onSaveSkill,
  onDeleteSkill
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    category: 'Core Testing' as Skill['category'],
    level: 0,
    displayOrder: 1
  });

  const activeCategories = Array.from(new Set(skills.map((s) => s.category)));

  const filtered = [...skills]
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
    .filter((skill) => {
      const matchesCat = selectedCategory === 'All' || skill.category === selectedCategory;
      const matchesSearch =
        !search.trim() ||
        skill.name.toLowerCase().includes(search.toLowerCase()) ||
        skill.category.toLowerCase().includes(search.toLowerCase());
      return matchesCat && matchesSearch;
    });

  const handleOpenCreate = () => {
    setEditingSkill(null);
    setFormData({
      name: '',
      category: 'Core Testing',
      level: 0,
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
      level: skill.level ?? 0,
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
          level: Number(formData.level) || 0,
          displayOrder: Number(formData.displayOrder) || 1
        },
        editingSkill?.id
      );
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err?.message || 'Failed to save skill.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteSkill(id);
      setDeletingId(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to delete skill.');
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-line)]">
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] mb-1.5">
            QA Capabilities
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            Skills & Categories
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Organize your testing skills across clear QA categories without arbitrary percentages.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="btn-lime inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Skill</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 bg-[var(--bg-secondary)]/70 border border-[var(--border-subtle)] rounded-xl overflow-x-auto">
          {['All', ...activeCategories].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-mono rounded-lg whitespace-nowrap transition-colors ${
                selectedCategory === cat
                  ? 'bg-[#14150F] text-[var(--accent-lime)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[230px]">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search skills..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-xl pl-10 pr-4 py-2 text-xs font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/75 focus:outline-none focus:border-[#4B5E14]"
          />
        </div>
      </div>

      {error && !isModalOpen && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs">
          {error}
        </div>
      )}

      {/* Skills Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.length === 0 ? (
          <div className="col-span-full editorial-card p-10 text-center text-xs font-mono text-[var(--text-muted)]">
            No skills match your current filter.
          </div>
        ) : (
          filtered.map((skill) => (
            <div
              key={skill.id}
              className="editorial-card p-4 flex items-center justify-between gap-3 hover:border-[var(--border-line)] transition-colors"
            >
              <div className="min-w-0 space-y-1">
                <div className="text-sm font-display font-bold text-[var(--text-primary)] truncate">
                  {skill.name}
                </div>
                <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                  <span className="text-[var(--accent-primary)]">{skill.category}</span>
                  <span>·</span>
                  <span>#{skill.displayOrder}</span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(skill)}
                  className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-secondary)]"
                  aria-label={`Edit ${skill.name}`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingId(skill.id)}
                  className="p-1.5 text-red-600 hover:text-red-700 rounded-lg hover:bg-red-50"
                  aria-label={`Delete ${skill.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14150F]/55 backdrop-blur-xs">
          <div className="editorial-card max-w-sm w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
              <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">
                {editingSkill ? 'Edit Skill' : 'Add Skill'}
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
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Skill Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Exploratory Testing"
                  className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value as Skill['category'] })
                  }
                  className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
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
                  {saving ? 'Saving...' : 'Save Skill'}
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
                Delete Skill
              </h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Are you sure you want to remove this skill from your portfolio?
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
