import React, { useState } from 'react';
import {
  Inbox,
  Search,
  Trash2,
  Eye,
  Mail,
  Building,
  Calendar,
  X,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { Inquiry } from '../../types/index.ts';

interface AdminInquiriesProps {
  inquiries: Inquiry[];
  onUpdateStatus: (id: string, status: Inquiry['status']) => Promise<void>;
  onDeleteInquiry: (id: string) => Promise<void>;
}

export const AdminInquiries: React.FC<AdminInquiriesProps> = ({
  inquiries,
  onUpdateStatus,
  onDeleteInquiry
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [search, setSearch] = useState<string>('');
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const statuses = ['All', 'New', 'Contacted', 'In Progress', 'Completed', 'Archived'];

  const filtered = inquiries.filter((inq) => {
    const matchesStatus = filterStatus === 'All' || inq.status === filterStatus;
    const matchesSearch =
      !search.trim() ||
      inq.name.toLowerCase().includes(search.toLowerCase()) ||
      inq.email.toLowerCase().includes(search.toLowerCase()) ||
      (inq.company && inq.company.toLowerCase().includes(search.toLowerCase())) ||
      inq.message.toLowerCase().includes(search.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const handleStatusChange = async (id: string, newStatus: Inquiry['status']) => {
    try {
      await onUpdateStatus(id, newStatus);
      if (selectedInquiry && selectedInquiry.id === id) {
        setSelectedInquiry({ ...selectedInquiry, status: newStatus });
      }
    } catch (err: any) {
      console.error('Failed to update inquiry status:', err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteInquiry(id);
      setDeletingId(null);
      if (selectedInquiry?.id === id) {
        setSelectedInquiry(null);
      }
    } catch (err: any) {
      console.error('Failed to delete inquiry:', err);
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-bold font-display text-white">Client Project Inquiries</h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Incoming inquiries submitted through the contact form, backed by real database storage.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Status Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-white/[0.03] border border-white/10 rounded-xl overflow-x-auto">
          {statuses.map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 text-xs font-mono rounded-lg whitespace-nowrap transition-colors ${
                filterStatus === st
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search inquiries..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/[0.03] border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="border border-white/10 rounded-xl overflow-hidden bg-[#0c0e15]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.02] border-b border-white/10 text-zinc-400 font-mono uppercase">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Client</th>
                <th className="py-3 px-4">Project Type</th>
                <th className="py-3 px-4">Budget</th>
                <th className="py-3 px-4">Message Preview</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-zinc-500 font-mono">
                    No inquiries found matching criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((inq) => (
                  <tr key={inq.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4 font-mono text-zinc-400 whitespace-nowrap">
                      {new Date(inq.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{inq.name}</div>
                      <div className="text-[11px] text-zinc-400 font-mono">{inq.email}</div>
                      {inq.company && (
                        <div className="text-[10px] text-zinc-500">{inq.company}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-indigo-300">{inq.projectType}</td>
                    <td className="py-3 px-4 font-mono text-zinc-300">{inq.budget}</td>
                    <td className="py-3 px-4 text-zinc-400 max-w-xs truncate">{inq.message}</td>
                    <td className="py-3 px-4">
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          handleStatusChange(inq.id, e.target.value as Inquiry['status'])
                        }
                        className={`text-[11px] font-mono rounded px-2 py-1 border bg-[#11141e] focus:outline-none ${
                          inq.status === 'New'
                            ? 'text-amber-400 border-amber-500/30'
                            : inq.status === 'Contacted'
                            ? 'text-cyan-400 border-cyan-500/30'
                            : inq.status === 'In Progress'
                            ? 'text-indigo-400 border-indigo-500/30'
                            : inq.status === 'Completed'
                            ? 'text-emerald-400 border-emerald-500/30'
                            : 'text-zinc-400 border-zinc-700'
                        }`}
                      >
                        <option value="New">New</option>
                        <option value="Contacted">Contacted</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Archived">Archived</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setSelectedInquiry(inq)}
                          className="p-1.5 text-zinc-400 hover:text-white rounded hover:bg-white/10"
                          title="View Full Inquiry"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeletingId(inq.id)}
                          className="p-1.5 text-red-400 hover:text-red-300 rounded hover:bg-red-950/20"
                          title="Delete Inquiry"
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

      {/* View Inquiry Modal */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#0e111a] border border-white/10 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-lg font-bold font-display text-white">Inquiry Details</h3>
              <button
                onClick={() => setSelectedInquiry(null)}
                className="p-1 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-white/[0.02] border border-white/5">
                <div>
                  <span className="text-zinc-400 block font-mono">From:</span>
                  <span className="font-semibold text-white text-sm">{selectedInquiry.name}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block font-mono">Email:</span>
                  <a
                    href={`mailto:${selectedInquiry.email}`}
                    className="text-indigo-400 hover:underline"
                  >
                    {selectedInquiry.email}
                  </a>
                </div>
                <div>
                  <span className="text-zinc-400 block font-mono">Project Type:</span>
                  <span className="text-zinc-200">{selectedInquiry.projectType}</span>
                </div>
                <div>
                  <span className="text-zinc-400 block font-mono">Estimated Budget:</span>
                  <span className="text-emerald-400 font-mono">{selectedInquiry.budget}</span>
                </div>
                {selectedInquiry.timeline && (
                  <div>
                    <span className="text-zinc-400 block font-mono">Preferred Timeline:</span>
                    <span className="text-cyan-300 font-mono">{selectedInquiry.timeline}</span>
                  </div>
                )}
                {selectedInquiry.company && (
                  <div className={selectedInquiry.timeline ? '' : 'col-span-2'}>
                    <span className="text-zinc-400 block font-mono">Company:</span>
                    <span className="text-zinc-200">{selectedInquiry.company}</span>
                  </div>
                )}
              </div>

              <div>
                <span className="text-zinc-400 block font-mono mb-1">Message:</span>
                <div className="p-4 rounded-lg bg-[#090b10] border border-white/10 text-zinc-200 text-sm leading-relaxed whitespace-pre-wrap">
                  {selectedInquiry.message}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] font-mono text-zinc-400">
                  Received on {new Date(selectedInquiry.createdAt).toLocaleString()}
                </span>
                <a
                  href={`mailto:${selectedInquiry.email}?subject=Regarding your project inquiry`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#10131d] border border-white/10 rounded-xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Delete Inquiry</h3>
            <p className="text-xs text-zinc-400">
              Are you sure you want to permanently delete this client inquiry?
            </p>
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
