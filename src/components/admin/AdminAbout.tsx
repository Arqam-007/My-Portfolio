import React, { useState } from 'react';
import { Save, User, CheckCircle2 } from 'lucide-react';
import { AboutData } from '../../types/index.ts';

interface AdminAboutProps {
  about: AboutData | null;
  onSaveAbout: (data: Partial<AboutData>) => Promise<void>;
}

export const AdminAbout: React.FC<AdminAboutProps> = ({ about, onSaveAbout }) => {
  const [formData, setFormData] = useState({
    intro: about?.intro || '',
    bio: about?.bio || '',
    highlights: (about?.highlights || []).join('\n'),
    resumeUrl: about?.resumeUrl || ''
  });

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedSuccess(false);

    try {
      setSaving(true);
      await onSaveAbout({
        intro: formData.intro.trim(),
        bio: formData.bio.trim(),
        highlights: formData.highlights.split('\n').map((s) => s.trim()).filter(Boolean),
        resumeUrl: formData.resumeUrl.trim()
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update about data');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-6 border-b border-white/10">
        <h1 className="text-2xl font-bold font-display text-white">About & Personal Biography</h1>
        <p className="text-xs text-zinc-400 font-mono mt-1">
          Update personal introduction, engineering philosophy, and competence highlights.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>About section updated successfully!</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-lg bg-red-950/40 border border-red-500/30 text-red-300 text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-6 rounded-xl bg-[#0c0e15] border border-white/10 space-y-6 text-xs">
        <div>
          <label className="block font-mono text-zinc-300 mb-1.5">
            Primary Introduction (Bold Kicker)
          </label>
          <textarea
            rows={3}
            required
            value={formData.intro}
            onChange={(e) => setFormData({ ...formData, intro: e.target.value })}
            className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500 text-sm"
          />
        </div>

        <div>
          <label className="block font-mono text-zinc-300 mb-1.5">
            Full Biography / Background Narrative
          </label>
          <textarea
            rows={5}
            required
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500 text-sm leading-relaxed"
          />
        </div>

        <div>
          <label className="block font-mono text-zinc-300 mb-1.5">
            Key Highlights & Competencies (One per line)
          </label>
          <textarea
            rows={5}
            value={formData.highlights}
            onChange={(e) => setFormData({ ...formData, highlights: e.target.value })}
            className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500 font-mono"
          />
        </div>

        <div>
          <label className="block font-mono text-zinc-300 mb-1.5">
            Resume / CV Download URL (Optional)
          </label>
          <input
            type="text"
            value={formData.resumeUrl}
            onChange={(e) => setFormData({ ...formData, resumeUrl: e.target.value })}
            placeholder="https://..."
            className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="pt-4 border-t border-white/10 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save Biography'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
