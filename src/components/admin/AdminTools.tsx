import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  X,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  Wrench
} from 'lucide-react';
import { Tool } from '../../types/index.ts';
import { ToolIcon, TOOL_ICON_OPTIONS } from '../icons/ToolIcon.tsx';

interface AdminToolsProps {
  tools: Tool[];
  onSaveTool: (tool: Partial<Tool>, id?: string) => Promise<void>;
  onDeleteTool: (id: string) => Promise<void>;
}

export const AdminTools: React.FC<AdminToolsProps> = ({
  tools,
  onSaveTool,
  onDeleteTool
}) => {
  const [editingTool, setEditingTool] = useState<Tool | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [reorderingId, setReorderingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    role: '',
    icon: 'Jira',
    displayOrder: 1
  });

  const sortedTools = [...tools].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  const handleOpenCreate = () => {
    setEditingTool(null);
    setFormData({
      name: '',
      role: '',
      icon: 'Bug',
      displayOrder: sortedTools.length + 1
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (tool: Tool) => {
    setEditingTool(tool);
    setFormData({
      name: tool.name,
      role: tool.role,
      icon: tool.icon || 'Wrench',
      displayOrder: tool.displayOrder ?? 1
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= sortedTools.length) return;

    const current = sortedTools[index];
    const neighbor = sortedTools[targetIndex];
    const currentOrder = current.displayOrder ?? index + 1;
    const neighborOrder = neighbor.displayOrder ?? targetIndex + 1;

    try {
      setReorderingId(current.id);
      await Promise.all([
        onSaveTool({ displayOrder: neighborOrder === currentOrder ? targetIndex + 1 : neighborOrder }, current.id),
        onSaveTool({ displayOrder: neighborOrder === currentOrder ? index + 1 : currentOrder }, neighbor.id)
      ]);
    } catch (err: any) {
      setError(err?.message || 'Failed to reorder tools.');
    } finally {
      setReorderingId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.name.trim() || !formData.role.trim()) {
      setError('Tool name and role description are required.');
      return;
    }

    try {
      setSaving(true);
      await onSaveTool(
        {
          name: formData.name.trim(),
          role: formData.role.trim(),
          icon: formData.icon,
          displayOrder: Number(formData.displayOrder) || 1
        },
        editingTool?.id
      );
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err?.message || 'Failed to save tool.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteTool(id);
      setDeletingId(null);
    } catch (err: any) {
      setError(err?.message || 'Failed to delete tool.');
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-line)]">
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] mb-1.5">
            Synced with Public Portfolio
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            QA Tools Manager
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Add, edit, reorder, or remove the testing and documentation tools displayed in your Tools section.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="btn-lime inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add QA Tool</span>
        </button>
      </div>

      {error && !isModalOpen && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs">
          {error}
        </div>
      )}

      {/* Tools Grid */}
      {sortedTools.length === 0 ? (
        <div className="editorial-card p-12 text-center space-y-3">
          <Wrench className="w-8 h-8 text-[var(--text-muted)] mx-auto" />
          <div className="text-sm font-display font-semibold text-[var(--text-primary)]">
            No QA tools configured yet
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Click "Add QA Tool" to add items like Jira, Trello, Postman, or Chrome DevTools.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedTools.map((tool, index) => (
            <div
              key={tool.id}
              className="editorial-card p-5 flex flex-col justify-between gap-4 hover:border-[var(--border-line)] transition-all"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-[#14150F] text-[var(--accent-lime)] flex items-center justify-center shrink-0">
                  <ToolIcon icon={tool.icon} className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-display font-bold text-[var(--text-primary)] truncate">
                      {tool.name}
                    </h3>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                      #{tool.displayOrder}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">
                    {tool.role}
                  </p>
                  <div className="text-[10px] font-mono text-[var(--text-muted)] mt-2">
                    Icon: {tool.icon}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove(index, 'up')}
                    disabled={index === 0 || reorderingId === tool.id}
                    aria-label={`Move ${tool.name} up`}
                    className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] hover:bg-[var(--bg-secondary)] text-[var(--text-primary)] disabled:opacity-35 transition-colors"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(index, 'down')}
                    disabled={index === sortedTools.length - 1 || reorderingId === tool.id}
                    aria-label={`Move ${tool.name} down`}
                    className="p-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] hover:bg-[var(--bg-secondary)] text-[var(--text-primary)] disabled:opacity-35 transition-colors"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(tool)}
                    className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
                    aria-label={`Edit ${tool.name}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingId(tool.id)}
                    className="p-1.5 rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
                    aria-label={`Delete ${tool.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14150F]/55 backdrop-blur-xs overflow-y-auto">
          <div className="editorial-card max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-3.5 border-b border-[var(--border-subtle)]">
              <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">
                {editingTool ? 'Edit QA Tool' : 'Add New QA Tool'}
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
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Tool Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Jira"
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14] focus:ring-2 focus:ring-[#C8FF3D]/60"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                    Order
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.displayOrder}
                    onChange={(e) =>
                      setFormData({ ...formData, displayOrder: Number(e.target.value) })
                    }
                    className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14] focus:ring-2 focus:ring-[#C8FF3D]/60"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                  Purpose / Usage Description *
                </label>
                <input
                  type="text"
                  required
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  placeholder="e.g. Issue tracking & bug reporting"
                  className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14] focus:ring-2 focus:ring-[#C8FF3D]/60"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-2">
                  Select Icon
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-48 overflow-y-auto p-1">
                  {TOOL_ICON_OPTIONS.map((opt) => {
                    const selected = formData.icon === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, icon: opt.value })}
                        className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-[10px] font-mono transition-all ${
                          selected
                            ? 'bg-[#14150F] border-[#14150F] text-[var(--accent-lime)] font-semibold'
                            : 'bg-[var(--bg-main)]/60 border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-line)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        <ToolIcon icon={opt.value} className="w-4 h-4" />
                        <span className="truncate w-full text-center leading-tight">
                          {opt.label.replace(' Icon', '').replace('Microsoft ', '')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] hover:bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-lime px-5 py-2 rounded-xl text-xs disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingTool ? 'Save Changes' : 'Add Tool'}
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
                Delete QA Tool
              </h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              This tool will be removed from your admin panel and public Tools section. This action cannot be undone.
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
