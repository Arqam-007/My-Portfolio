import React, { useState } from 'react';
import {
  Search,
  Trash2,
  Eye,
  Mail,
  X,
  AlertTriangle,
  Inbox
} from 'lucide-react';
import { Inquiry } from '../../types/index.ts';

interface AdminInquiriesProps {
  inquiries: Inquiry[];
  onUpdateStatus: (id: string, status: Inquiry['status']) => Promise<void>;
  onDeleteInquiry: (id: string) => Promise<void>;
}

const STATUS_TABS = ['All', 'New', 'Contacted', 'In Progress', 'Completed', 'Archived'] as const;

const getStatusBadgeClasses = (status: Inquiry['status']) => {
  switch (status) {
    case 'New':
      return 'bg-[var(--accent-lime)] text-[#14150F] border-[#B4EB2A] font-semibold';
    case 'Contacted':
      return 'bg-[#E9E5DA] text-[#14150F] border-[var(--border-line)]';
    case 'In Progress':
      return 'bg-[#4B5E14]/12 text-[#4B5E14] border-[#4B5E14]/25 font-medium';
    case 'Completed':
      return 'bg-[#14150F] text-[#F3F0E8] border-[#14150F]';
    default:
      return 'bg-[var(--bg-main)] text-[var(--text-muted)] border-[var(--border-subtle)]';
  }
};

export const AdminInquiries: React.FC<AdminInquiriesProps> = ({
  inquiries,
  onUpdateStatus,
  onDeleteInquiry
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [search, setSearch] = useState<string>('');
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = inquiries.filter((inq) => {
    const matchesStatus = filterStatus === 'All' || inq.status === filterStatus;
    const query = search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      inq.name.toLowerCase().includes(query) ||
      inq.email.toLowerCase().includes(query) ||
      (inq.company && inq.company.toLowerCase().includes(query)) ||
      (inq.projectType && inq.projectType.toLowerCase().includes(query)) ||
      inq.message.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  const handleStatusChange = async (id: string, newStatus: Inquiry['status']) => {
    try {
      await onUpdateStatus(id, newStatus);
      if (selectedInquiry && selectedInquiry.id === id) {
        setSelectedInquiry({ ...selectedInquiry, status: newStatus });
      }
    } catch (err) {
      console.error('Failed to update message status:', err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteInquiry(id);
      setDeletingId(null);
      if (selectedInquiry?.id === id) {
        setSelectedInquiry(null);
      }
    } catch (err) {
      console.error('Failed to delete message:', err);
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-6 border-b border-[var(--border-line)]">
        <span className="inline-block text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] mb-1.5">
          Inbox
        </span>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
          Contact Messages
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
          Review, update status, reply to, or delete messages submitted through your portfolio contact form.
        </p>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 bg-[var(--bg-secondary)]/70 border border-[var(--border-subtle)] rounded-xl overflow-x-auto">
          {STATUS_TABS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 text-xs font-mono rounded-lg whitespace-nowrap transition-colors ${
                filterStatus === st
                  ? 'bg-[#14150F] text-[var(--accent-lime)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/60'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search messages..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-xl pl-10 pr-4 py-2 text-xs font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/75 focus:outline-none focus:border-[#4B5E14]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="editorial-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--bg-secondary)]/60 border-b border-[var(--border-subtle)] text-[var(--text-muted)] font-mono uppercase text-[11px]">
              <tr>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Sender</th>
                <th className="py-3.5 px-4">Topic</th>
                <th className="py-3.5 px-4">Message</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-4 text-center">
                    <Inbox className="w-7 h-7 text-[var(--text-muted)] mx-auto mb-2" />
                    <div className="text-sm font-display font-semibold text-[var(--text-primary)]">
                      No messages found
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      {filterStatus === 'All' && !search.trim()
                        ? 'Messages submitted via the public Contact form will appear here.'
                        : 'Try clearing your search or choosing another status filter.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((inq) => (
                  <tr key={inq.id} className="hover:bg-[var(--bg-main)]/65 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-[var(--text-muted)] whitespace-nowrap">
                      {new Date(inq.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[var(--text-primary)]">{inq.name}</div>
                      <div className="text-[11px] font-mono text-[var(--text-muted)]">
                        {inq.email}
                      </div>
                      {inq.company && (
                        <div className="text-[11px] text-[var(--text-muted)]">{inq.company}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[var(--text-secondary)]">
                      {inq.projectType || 'General Inquiry'}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--text-secondary)] max-w-xs truncate">
                      {inq.message}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          handleStatusChange(inq.id, e.target.value as Inquiry['status'])
                        }
                        className={`text-[11px] font-mono rounded-lg px-2.5 py-1 border focus:outline-none cursor-pointer ${getStatusBadgeClasses(
                          inq.status
                        )}`}
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Archived">Archived</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedInquiry(inq)}
                          className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-secondary)]"
                          title="View message"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingId(inq.id)}
                          className="p-1.5 text-red-600 hover:text-red-700 rounded-lg hover:bg-red-50"
                          title="Delete message"
                        >
                          <Trash2 className="w-4 h-4" />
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

      {/* Message Detail Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14150F]/55 backdrop-blur-xs">
          <div className="editorial-card max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3.5 border-b border-[var(--border-subtle)]">
              <h3 className="text-lg font-display font-bold text-[var(--text-primary)]">
                Message Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-secondary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)]">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                    From
                  </span>
                  <span className="font-semibold text-[var(--text-primary)] text-sm">
                    {selectedInquiry.name}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                    Email
                  </span>
                  <a
                    href={`mailto:${selectedInquiry.email}`}
                    className="text-[var(--accent-primary)] font-medium hover:underline break-all"
                  >
                    {selectedInquiry.email}
                  </a>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                    Topic
                  </span>
                  <span className="text-[var(--text-primary)]">
                    {selectedInquiry.projectType || 'General Inquiry'}
                  </span>
                </div>
                {selectedInquiry.budget && (
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                      Reference / Scope
                    </span>
                    <span className="text-[var(--text-primary)] font-mono">
                      {selectedInquiry.budget}
                    </span>
                  </div>
                )}
                {selectedInquiry.company && (
                  <div className="sm:col-span-2">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] block">
                      Organization
                    </span>
                    <span className="text-[var(--text-primary)]">{selectedInquiry.company}</span>
                  </div>
                )}
              </div>

              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] block mb-1.5">
                  Message
                </span>
                <div className="p-4 rounded-xl bg-[var(--bg-main)]/60 border border-[var(--border-line)] text-[var(--text-primary)] text-sm leading-relaxed whitespace-pre-wrap">
                  {selectedInquiry.message}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
                <span className="text-[11px] font-mono text-[var(--text-muted)]">
                  Received {new Date(selectedInquiry.createdAt).toLocaleString()}
                </span>
                <a
                  href={`mailto:${selectedInquiry.email}?subject=Re: Portfolio inquiry`}
                  className="btn-lime inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Reply via Email</span>
                </a>
              </div>
            </div>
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
                Delete Message
              </h3>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Are you sure you want to permanently delete this contact message?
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
