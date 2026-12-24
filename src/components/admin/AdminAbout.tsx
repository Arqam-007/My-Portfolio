import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, AlertCircle } from 'lucide-react';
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

  useEffect(() => {
    if (about) {
      setFormData({
        intro: about.intro || '',
        bio: about.bio || '',
        highlights: (about.highlights || []).join('\n'),
        resumeUrl: about.resumeUrl || ''
      });
    }
  }, [about]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedSuccess(false);

    try {
      setSaving(true);
      await onSaveAbout({
        intro: formData.intro.trim(),
        bio: formData.bio.trim(),
        highlights: formData.highlights
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        resumeUrl: formData.resumeUrl.trim()
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err: any) {
      setError(err?.message || 'Failed to update About Me section.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-6 border-b border-[var(--border-line)]">
        <span className="inline-block text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] mb-1.5">
          Personal Profile
        </span>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
          About Me
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
          Edit your QA Tester introduction, background narrative, key highlights, and optional CV link.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-xl bg-[#C8FF3D]/30 border border-[#4B5E14]/25 text-[#14150F] text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#4B5E14]" />
          <span>About Me content saved and synced live to your portfolio.</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="editorial-card p-6 sm:p-8 space-y-6">
        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
            Primary Introduction *
          </label>
          <textarea
            rows={3}
            required
            value={formData.intro}
            onChange={(e) => setFormData({ ...formData, intro: e.target.value })}
            className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl p-3.5 text-sm text-[var(--text-primary)] leading-relaxed focus:outline-none focus:bg-white focus:border-[#4B5E14] focus:ring-2 focus:ring-[#C8FF3D]/50"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
            Full Background Narrative *
          </label>
          <textarea
            rows={6}
            required
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl p-3.5 text-sm text-[var(--text-primary)] leading-relaxed focus:outline-none focus:bg-white focus:border-[#4B5E14] focus:ring-2 focus:ring-[#C8FF3D]/50"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
            Key Testing Highlights (One per line)
          </label>
          <textarea
            rows={5}
            value={formData.highlights}
            onChange={(e) => setFormData({ ...formData, highlights: e.target.value })}
            className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl p-3.5 text-xs font-mono text-[var(--text-primary)] leading-relaxed focus:outline-none focus:bg-white focus:border-[#4B5E14] focus:ring-2 focus:ring-[#C8FF3D]/50"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
            Resume / CV URL (Optional)
          </label>
          <input
            type="text"
            value={formData.resumeUrl}
            onChange={(e) => setFormData({ ...formData, resumeUrl: e.target.value })}
            placeholder="https://... (optional)"
            className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
          />
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-lime inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save About Me'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
