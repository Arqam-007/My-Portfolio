import React, { useState } from 'react';
import { Save, Sliders, CheckCircle2 } from 'lucide-react';
import { SiteSettings } from '../../types/index.ts';
import { PortraitManager } from './PortraitManager.tsx';

interface AdminSettingsProps {
  settings: SiteSettings | null;
  onSaveSettings: (data: Partial<SiteSettings>) => Promise<void>;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({ settings, onSaveSettings }) => {
  const [formData, setFormData] = useState<SiteSettings>({
    name: settings?.name || 'Arqam Butt',
    title: settings?.title || 'Software Engineer',
    roleLabel: settings?.roleLabel || 'SOFTWARE ENGINEER • FREELANCER',
    heroHeadline: settings?.heroHeadline || 'Turning Ideas Into Scalable Digital Products.',
    heroSubtitle:
      settings?.heroSubtitle ||
      'I design and build modern web applications, mobile apps, backend systems and cloud infrastructure for businesses worldwide.',
    email: settings?.email || 'arqamb887@gmail.com',
    phone: settings?.phone || '',
    fiverrUrl: settings?.fiverrUrl || 'https://www.fiverr.com',
    linkedinUrl: settings?.linkedinUrl || 'https://www.linkedin.com',
    githubUrl: settings?.githubUrl || 'https://github.com',
    completedProjects: settings?.completedProjects ?? 120,
    satisfiedClients: settings?.satisfiedClients ?? 85,
    yearsExperience: settings?.yearsExperience ?? 6,
    countriesServed: settings?.countriesServed ?? 18,
    seoTitle: settings?.seoTitle || 'Arqam Butt — Senior Software Engineer | Web, Mobile & Cloud Solutions',
    seoDescription:
      settings?.seoDescription ||
      'Portfolio of Arqam Butt, Software Engineer building scalable digital products, mobile apps, and cloud infrastructure.',
    availabilityStatus: settings?.availabilityStatus || 'Available for Q2/Q3 Projects',
    portraitUrl: settings?.portraitUrl || '/assets/arqam-butt-portrait.png'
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
      await onSaveSettings({
        ...formData,
        completedProjects: Number(formData.completedProjects),
        satisfiedClients: Number(formData.satisfiedClients),
        yearsExperience: Number(formData.yearsExperience),
        countriesServed: Number(formData.countriesServed)
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="pb-6 border-b border-white/10">
        <h1 className="text-2xl font-bold font-display text-white">Global Site Settings</h1>
        <p className="text-xs text-zinc-400 font-mono mt-1">
          Configure branding, hero copy, freelance platform URLs, live statistics, and SEO metadata.
        </p>
      </div>

      {savedSuccess && (
        <div className="p-3.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Site settings updated and live across the entire website!</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-lg bg-red-950/40 border border-red-500/30 text-red-300 text-xs">
          {error}
        </div>
      )}

      {/* Interactive Official Portrait Management Studio */}
      <PortraitManager
        currentPortraitUrl={formData.portraitUrl}
        onPortraitUpdated={(newUrl) => {
          setFormData((prev) => ({ ...prev, portraitUrl: newUrl }));
          onSaveSettings({ portraitUrl: newUrl });
        }}
      />

      <form onSubmit={handleSubmit} className="p-6 rounded-xl bg-[#0c0e15] border border-white/10 space-y-6 text-xs">
        {/* Brand & Identity */}
        <div>
          <h2 className="text-sm font-bold text-white font-display mb-4">Personal Brand & Titles</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-zinc-300 mb-1">Display Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-mono text-zinc-300 mb-1">Professional Title</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-mono text-zinc-300 mb-1">Availability Label</label>
              <input
                type="text"
                value={formData.availabilityStatus}
                onChange={(e) => setFormData({ ...formData, availabilityStatus: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block font-mono text-zinc-300 mb-1">Active Portrait Image Path / URL</label>
            <input
              type="text"
              value={formData.portraitUrl || ''}
              onChange={(e) => setFormData({ ...formData, portraitUrl: e.target.value })}
              placeholder="/assets/arqam-butt-portrait.png"
              className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-indigo-500"
            />
            <p className="text-[11px] text-zinc-400 mt-1">
              Controls the official photograph shown in the Hero 3D Card, About orbital ring, and preview cards.
            </p>
          </div>
        </div>

        {/* Hero Copy */}
        <div className="pt-4 border-t border-white/10">
          <h2 className="text-sm font-bold text-white font-display mb-4">Hero Section Copy</h2>
          <div className="space-y-4">
            <div>
              <label className="block font-mono text-zinc-300 mb-1">Role Label (Small Kicker)</label>
              <input
                type="text"
                value={formData.roleLabel}
                onChange={(e) => setFormData({ ...formData, roleLabel: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-mono text-zinc-300 mb-1">Hero Main Headline</label>
              <textarea
                rows={2}
                value={formData.heroHeadline}
                onChange={(e) => setFormData({ ...formData, heroHeadline: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500 text-sm"
              />
            </div>

            <div>
              <label className="block font-mono text-zinc-300 mb-1">Hero Subtitle / Description</label>
              <textarea
                rows={3}
                value={formData.heroSubtitle}
                onChange={(e) => setFormData({ ...formData, heroSubtitle: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500 leading-relaxed"
              />
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="pt-4 border-t border-white/10">
          <h2 className="text-sm font-bold text-white font-display mb-4">Editable Live Statistics</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block font-mono text-zinc-300 mb-1">Completed Projects</label>
              <input
                type="number"
                value={formData.completedProjects}
                onChange={(e) => setFormData({ ...formData, completedProjects: Number(e.target.value) })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-mono text-zinc-300 mb-1">Satisfied Clients</label>
              <input
                type="number"
                value={formData.satisfiedClients}
                onChange={(e) => setFormData({ ...formData, satisfiedClients: Number(e.target.value) })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-mono text-zinc-300 mb-1">Years Experience</label>
              <input
                type="number"
                value={formData.yearsExperience}
                onChange={(e) => setFormData({ ...formData, yearsExperience: Number(e.target.value) })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-mono text-zinc-300 mb-1">Countries Served</label>
              <input
                type="number"
                value={formData.countriesServed}
                onChange={(e) => setFormData({ ...formData, countriesServed: Number(e.target.value) })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* External Links & Profiles */}
        <div className="pt-4 border-t border-white/10">
          <h2 className="text-sm font-bold text-white font-display mb-4">Contacts & External Platforms</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-zinc-300 mb-1">Contact Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-mono text-zinc-300 mb-1">Phone / WhatsApp</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-mono text-zinc-300 mb-1">Fiverr Profile URL</label>
              <input
                type="url"
                value={formData.fiverrUrl}
                onChange={(e) => setFormData({ ...formData, fiverrUrl: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-mono text-zinc-300 mb-1">LinkedIn Profile URL</label>
              <input
                type="url"
                value={formData.linkedinUrl}
                onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-mono text-zinc-300 mb-1">GitHub Profile URL</label>
              <input
                type="url"
                value={formData.githubUrl}
                onChange={(e) => setFormData({ ...formData, githubUrl: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* SEO Meta */}
        <div className="pt-4 border-t border-white/10">
          <h2 className="text-sm font-bold text-white font-display mb-4">SEO & Search Snippet Meta</h2>
          <div className="space-y-4">
            <div>
              <label className="block font-mono text-zinc-300 mb-1">SEO Title Tag</label>
              <input
                type="text"
                value={formData.seoTitle}
                onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block font-mono text-zinc-300 mb-1">SEO Meta Description</label>
              <textarea
                rows={2}
                value={formData.seoDescription}
                onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Site Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
