import React, { useState } from 'react';
import {
  Send,
  Mail,
  ExternalLink,
  Github,
  Linkedin,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check
} from 'lucide-react';
import { api } from '../../services/api.ts';
import { SiteSettings } from '../../types/index.ts';

interface ContactProps {
  settings: SiteSettings | null;
}

const SERVICE_OPTIONS = [
  'Web Development',
  'Mobile App Development',
  'Backend Development',
  'API Development',
  'DevOps & Cloud',
  'AI Integration & Automation',
  'Game Development',
  'Full-Stack Turnkey Project',
  'Technical Architecture Consulting'
];

const BUDGET_RANGES = [
  '$2,500 - $5,000',
  '$5,000 - $10,000',
  '$10,000 - $25,000',
  '$25,000+',
  'Flexible / Hourly Consultation'
];

export const Contact: React.FC<ContactProps> = ({ settings }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    projectType: 'Web Development',
    budget: '$5,000 - $10,000',
    timeline: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const email = settings?.email || 'arqamb887@gmail.com';
  const fiverrUrl = settings?.fiverrUrl || 'https://www.fiverr.com/arqambutt';
  const linkedinUrl = settings?.linkedinUrl || 'https://www.linkedin.com/in/arqambutt';
  const githubUrl = settings?.githubUrl || 'https://github.com/arqambutt';

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMessage('Please provide your name, email, and a project description.');
      return;
    }

    try {
      setLoading(true);
      const res = await api.submitContact(formData);
      setSuccessMessage(res.message || 'Thank you. Your inquiry has been received, and I will be in touch shortly.');
      setFormData({
        name: '',
        email: '',
        company: '',
        projectType: 'Web Development',
        budget: '$5,000 - $10,000',
        timeline: '',
        message: ''
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit inquiry. Please try again or reach out via email directly.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 relative border-t border-[var(--border-line)] bg-[var(--bg-secondary)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-16">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent-primary)] uppercase tracking-widest mb-3 font-semibold">
            <span>Contact</span>
          </div>

          {/* Large Confident Heading */}
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold font-display text-[var(--text-primary)] tracking-tight max-w-4xl text-balance leading-[1.08]">
            Have a project in mind? Let's build something{' '}
            <span className="editorial-mark">remarkable together.</span>
          </h2>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl mt-4 leading-relaxed font-normal">
            Whether you need a web platform, native mobile app, backend infrastructure, or technical consultation, I'm ready to discuss your requirements.
          </p>
        </div>

        {/* Dual-Column Conversion Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Direct Links & Reachout Channels */}
          <div className="lg:col-span-5 space-y-8">
            {/* Direct Email Card with One-Click Copy */}
            <div className="editorial-card p-6 rounded-2xl space-y-4">
              <div className="text-xs font-mono text-[var(--text-muted)] uppercase tracking-wider">
                Direct Email
              </div>

              <div className="flex items-center justify-between gap-3">
                <a
                  href={`mailto:${email}`}
                  className="text-base sm:text-lg font-mono font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors break-all"
                >
                  {email}
                </a>

                <button
                  onClick={handleCopyEmail}
                  className="p-2 rounded-lg bg-[var(--bg-main)] hover:bg-[var(--accent-lime)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-line)] transition-colors shrink-0 cursor-pointer"
                  title="Copy email address"
                  aria-label="Copy email address"
                >
                  {copiedEmail ? (
                    <Check className="w-4 h-4 text-[var(--accent-primary)]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="text-xs text-[var(--text-secondary)] pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between">
                <span>Typical Response Time:</span>
                <span className="font-mono font-semibold text-[var(--accent-primary)]">Within 4 hours</span>
              </div>
            </div>

            {/* Platform Links List */}
            <div className="space-y-3">
              <div className="text-xs font-mono text-[var(--text-muted)] uppercase tracking-wider">
                Verified Platforms
              </div>

              {/* Fiverr */}
              <a
                href={fiverrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-card p-4 rounded-xl flex items-center justify-between group hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[var(--bg-ink)] text-[var(--accent-lime)] group-hover:bg-[var(--accent-lime)] group-hover:text-[var(--bg-ink)] flex items-center justify-center font-bold text-xs transition-colors">
                    fi
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                      Fiverr Pro Profile
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Verified freelance reviews & escrow billing
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition-colors" />
              </a>

              {/* GitHub */}
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-card p-4 rounded-xl flex items-center justify-between group hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[var(--bg-ink)] text-[#F3F0E8] group-hover:bg-[var(--accent-lime)] group-hover:text-[var(--bg-ink)] flex items-center justify-center transition-colors">
                    <Github className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                      GitHub Repositories
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Code samples, open source, and architecture
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition-colors" />
              </a>

              {/* LinkedIn */}
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-card p-4 rounded-xl flex items-center justify-between group hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-[var(--bg-ink)] text-[#F3F0E8] group-hover:bg-[var(--accent-lime)] group-hover:text-[var(--bg-ink)] flex items-center justify-center transition-colors">
                    <Linkedin className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                      LinkedIn Network
                    </div>
                    <div className="text-xs text-[var(--text-muted)]">
                      Professional background & endorsements
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition-colors" />
              </a>
            </div>
          </div>

          {/* Right Column: Project Inquiry Form */}
          <div className="lg:col-span-7">
            <div className="editorial-card p-8 sm:p-10 rounded-2xl">
              <div className="mb-6">
                <h3 className="text-xl font-bold font-display text-[var(--text-primary)]">
                  Start a Project Discussion
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Fill in your project requirements and I will respond with initial technical feedback and scope estimates.
                </p>
              </div>

              {successMessage ? (
                <div className="p-8 rounded-xl bg-[var(--accent-lime)]/20 border border-[var(--accent-primary)]/30 space-y-3 text-center">
                  <CheckCircle2 className="w-10 h-10 text-[var(--accent-primary)] mx-auto" />
                  <div className="text-lg font-bold text-[var(--text-primary)] font-display">
                    Inquiry Received
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto leading-relaxed">
                    {successMessage}
                  </p>
                  <button
                    onClick={() => setSuccessMessage(null)}
                    className="mt-3 text-xs font-mono font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {errorMessage && (
                    <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-300 text-xs text-rose-800 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  {/* Name and Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-mono font-medium text-[var(--text-secondary)]">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. David Sterling"
                        className="w-full bg-[var(--bg-main)] border border-[var(--border-line)] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-mono font-medium text-[var(--text-secondary)]">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="david@company.com"
                        className="w-full bg-[var(--bg-main)] border border-[var(--border-line)] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                      />
                    </div>
                  </div>

                  {/* Service & Budget */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-mono font-medium text-[var(--text-secondary)]">
                        Service Needed
                      </label>
                      <select
                        value={formData.projectType}
                        onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                        className="w-full bg-[var(--bg-main)] border border-[var(--border-line)] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                      >
                        {SERVICE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-mono font-medium text-[var(--text-secondary)]">
                        Budget Range
                      </label>
                      <select
                        value={formData.budget}
                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                        className="w-full bg-[var(--bg-main)] border border-[var(--border-line)] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                      >
                        {BUDGET_RANGES.map((b) => (
                          <option key={b} value={b} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Company / Timeline */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-mono font-medium text-[var(--text-secondary)]">
                        Company / Project Name
                      </label>
                      <input
                        type="text"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        placeholder="Company or startup"
                        className="w-full bg-[var(--bg-main)] border border-[var(--border-line)] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-mono font-medium text-[var(--text-secondary)]">
                        Target Timeline
                      </label>
                      <input
                        type="text"
                        value={formData.timeline}
                        onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                        placeholder="e.g. 4-6 weeks, immediate"
                        className="w-full bg-[var(--bg-main)] border border-[var(--border-line)] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono font-medium text-[var(--text-secondary)]">
                      Project Scope & Goals *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell me about what you are building, target users, any existing codebase or designs, and your expected timeline..."
                      className="w-full bg-[var(--bg-main)] border border-[var(--border-line)] rounded-lg p-3.5 text-xs font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors leading-relaxed"
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-lime w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl disabled:opacity-50 text-xs font-semibold font-mono uppercase tracking-wider cursor-pointer"
                  >
                    {loading ? (
                      <span>Submitting inquiry...</span>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Project Inquiry</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
