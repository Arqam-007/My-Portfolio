import React, { useState, useEffect } from 'react';
import { Save, CheckCircle2, AlertCircle, User, ArrowRight } from 'lucide-react';
import { SiteSettings } from '../../types/index.ts';
import { PortraitManager } from './PortraitManager.tsx';

interface AdminSettingsProps {
  settings: SiteSettings | null;
  onSaveSettings: (data: Partial<SiteSettings>) => Promise<void>;
  onNavigateTab?: (tab: string) => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({
  settings,
  onSaveSettings,
  onNavigateTab
}) => {
  const [formData, setFormData] = useState<SiteSettings>({
    name: settings?.name || 'Muhammad Umar',
    title: settings?.title || 'QA Tester | Software Quality Assurance',
    roleLabel: settings?.roleLabel || 'QA TESTER',
    heroHeadline: settings?.heroHeadline || 'Ensuring Software Quality Through Careful Testing.',
    heroSubtitle:
      settings?.heroSubtitle ||
      "Hello, I'm Muhammad Umar, a motivated QA Tester passionate about software quality, identifying issues, and creating better user experiences. I enjoy exploring applications from a user's perspective to ensure every feature works as expected.",
    email: settings?.email || '[Your professional email]',
    phone: settings?.phone || '',
    location: settings?.location || '[City, Country]',
    fiverrUrl: settings?.fiverrUrl || '',
    linkedinUrl: settings?.linkedinUrl || '[Your LinkedIn profile]',
    githubUrl: settings?.githubUrl || '',
    completedProjects: settings?.completedProjects ?? 0,
    satisfiedClients: settings?.satisfiedClients ?? 0,
    yearsExperience: settings?.yearsExperience ?? 0,
    countriesServed: settings?.countriesServed ?? 0,
    seoTitle: settings?.seoTitle || 'Muhammad Umar — QA Tester | Software Quality Assurance',
    seoDescription:
      settings?.seoDescription ||
      'Portfolio of Muhammad Umar, a motivated QA Tester focused on software quality assurance, functional testing, smoke & regression testing, exploratory testing, test case design, UI & usability checks, bug reporting, and basic API testing.',
    availabilityStatus: settings?.availabilityStatus || 'Open to QA Opportunities',
    portraitUrl: settings?.portraitUrl || ''
  });

  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      setFormData((prev) => ({
        ...prev,
        ...settings
      }));
    }
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedSuccess(false);

    try {
      setSaving(true);
      await onSaveSettings({
        ...formData,
        completedProjects: Number(formData.completedProjects) || 0,
        satisfiedClients: Number(formData.satisfiedClients) || 0,
        yearsExperience: Number(formData.yearsExperience) || 0,
        countriesServed: Number(formData.countriesServed) || 0
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile settings.');
    } finally {
      setSaving(false);
    }
  };

  const isPlaceholder = (val?: string) =>
    Boolean(val && val.trim().startsWith('[') && val.trim().endsWith(']'));

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--border-line)]">
        <div>
          <span className="inline-block text-[11px] font-mono uppercase tracking-[0.14em] text-[var(--accent-primary)] mb-1.5">
            Site Configuration
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[var(--text-primary)] tracking-tight">
            Profile & Settings
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
            Update your QA Tester identity, hero copy, profile photo, contact links, and SEO metadata.
          </p>
        </div>

        {onNavigateTab && (
          <button
            type="button"
            onClick={() => onNavigateTab('about')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border-line)] bg-[var(--bg-surface)] hover:bg-[var(--bg-secondary)] text-xs font-medium text-[var(--text-primary)] transition-colors shrink-0"
          >
            <User className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            <span>Edit About Me</span>
            <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
          </button>
        )}
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-xl bg-[#C8FF3D]/30 border border-[#4B5E14]/25 text-[#14150F] text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#4B5E14]" />
          <span>Profile and site settings saved live across your website.</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Profile Image / QA Focus Card Manager */}
      <PortraitManager
        currentPortraitUrl={formData.portraitUrl}
        onPortraitUpdated={(newUrl) => {
          setFormData((prev) => ({ ...prev, portraitUrl: newUrl }));
          onSaveSettings({ portraitUrl: newUrl });
        }}
      />

      <form onSubmit={handleSubmit} className="editorial-card p-6 sm:p-8 space-y-8">
        {/* Identity */}
        <div>
          <h2 className="text-base font-display font-bold text-[var(--text-primary)] mb-4">
            Personal Identity & Title
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Professional Title *
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Availability Label
              </label>
              <input
                type="text"
                value={formData.availabilityStatus}
                onChange={(e) =>
                  setFormData({ ...formData, availabilityStatus: e.target.value })
                }
                className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Active Portrait Path / URL (Optional)
            </label>
            <input
              type="text"
              value={formData.portraitUrl || ''}
              onChange={(e) => setFormData({ ...formData, portraitUrl: e.target.value })}
              placeholder="Leave blank to display the QA Focus Card in the Hero"
              className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
            />
          </div>
        </div>

        {/* Hero Copy */}
        <div className="pt-6 border-t border-[var(--border-subtle)] space-y-4">
          <h2 className="text-base font-display font-bold text-[var(--text-primary)]">
            Hero Section Copy
          </h2>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Role Label
            </label>
            <input
              type="text"
              value={formData.roleLabel}
              onChange={(e) => setFormData({ ...formData, roleLabel: e.target.value })}
              className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Hero Headline
            </label>
            <textarea
              rows={2}
              value={formData.heroHeadline}
              onChange={(e) => setFormData({ ...formData, heroHeadline: e.target.value })}
              className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl p-3.5 text-sm font-medium text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              Hero Description
            </label>
            <textarea
              rows={3}
              value={formData.heroSubtitle}
              onChange={(e) => setFormData({ ...formData, heroSubtitle: e.target.value })}
              className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl p-3.5 text-sm text-[var(--text-primary)] leading-relaxed focus:outline-none focus:bg-white focus:border-[#4B5E14]"
            />
          </div>
        </div>

        {/* Contact Information */}
        <div className="pt-6 border-t border-[var(--border-subtle)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-display font-bold text-[var(--text-primary)]">
              Contact Information & Links
            </h2>
            {(isPlaceholder(formData.email) ||
              isPlaceholder(formData.location) ||
              isPlaceholder(formData.linkedinUrl)) && (
              <span className="text-[10px] font-mono px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-900">
                Replace bracketed placeholders with your real details
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Email Address
              </label>
              <input
                type="text"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="[Your professional email]"
                className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={formData.location || ''}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="[City, Country]"
                className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                LinkedIn Profile
              </label>
              <input
                type="text"
                value={formData.linkedinUrl}
                onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                placeholder="[Your LinkedIn profile]"
                className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Phone (Optional)
              </label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Optional"
                className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                GitHub Profile (Optional)
              </label>
              <input
                type="text"
                value={formData.githubUrl}
                onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                placeholder="Optional"
                className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Additional Profile URL (Optional)
              </label>
              <input
                type="text"
                value={formData.fiverrUrl}
                onChange={(e) => setFormData({ ...formData, fiverrUrl: e.target.value })}
                placeholder="Optional"
                className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
              />
            </div>
          </div>
        </div>

        {/* SEO Metadata */}
        <div className="pt-6 border-t border-[var(--border-subtle)] space-y-4">
          <h2 className="text-base font-display font-bold text-[var(--text-primary)]">
            SEO & Search Metadata
          </h2>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              SEO Title Tag
            </label>
            <input
              type="text"
              value={formData.seoTitle}
              onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
              className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
              SEO Meta Description
            </label>
            <textarea
              rows={2}
              value={formData.seoDescription}
              onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
              className="w-full bg-[var(--bg-main)]/60 border border-[var(--border-line)] rounded-xl p-3.5 text-sm text-[var(--text-primary)] focus:outline-none focus:bg-white focus:border-[#4B5E14]"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-lime inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
