import React, { useState } from 'react';
import {
  Send,
  Mail,
  Linkedin,
  MapPin,
  ExternalLink,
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
  'Manual Testing',
  'Functional Testing',
  'Smoke & Regression Testing',
  'Exploratory Testing',
  'Test Case Design',
  'UI & Usability Testing',
  'Bug Reporting',
  'Basic API Testing',
  'QA Role / Opportunity'
];

const ENGAGEMENT_OPTIONS = [
  'Discussion / Opportunity',
  'Full-Time QA Role',
  'Part-Time / Freelance QA',
  'Internship / Entry-Level',
  'Website Testing Review'
];

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function isValidHttpUrl(value: string): boolean {
  return /^https?:\/\/.+/i.test(value.trim());
}

export const Contact: React.FC<ContactProps> = ({ settings }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    projectType: 'Functional Testing',
    budget: 'Discussion / Opportunity',
    timeline: '',
    message: ''
  });

  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const email = settings?.email || '[Your professional email]';
  const linkedinUrl = settings?.linkedinUrl || '[Your LinkedIn profile]';
  const location = settings?.location || '[City, Country]';

  const hasValidEmail = isValidEmail(email);
  const hasValidLinkedin = isValidHttpUrl(linkedinUrl);

  const handleCopyEmail = () => {
    if (!hasValidEmail) return;
    navigator.clipboard.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      setErrorMessage('Please provide your name, email address, and a message.');
      return;
    }

    try {
      setLoading(true);
      const res = await api.submitContact(formData);
      setSuccessMessage(
        res.message ||
          'Thank you for reaching out. Your message has been received and I will get back to you soon.'
      );
      setFormData({
        name: '',
        email: '',
        company: '',
        projectType: 'Functional Testing',
        budget: 'Discussion / Opportunity',
        timeline: '',
        message: ''
      });
    } catch (err: any) {
      setErrorMessage(
        err.message ||
          'Failed to submit message. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-24 relative border-t border-[var(--border-line)] bg-[var(--bg-main)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="mb-16">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent-primary)] uppercase tracking-widest mb-3 font-semibold">
            <span>Contact</span>
          </div>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold font-display text-[var(--text-primary)] tracking-tight max-w-4xl text-balance leading-[1.08]">
            Let&apos;s Make Software{' '}
            <span className="editorial-mark">Better Together.</span>
          </h2>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl mt-4 leading-relaxed font-normal">
            Have a website or application that needs careful testing? I&apos;d be happy to connect, discuss your requirements, and help identify potential issues.
          </p>
        </div>

        {/* Dual-Column Conversion Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Direct Details (editable placeholders until updated in Admin Settings) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="text-xs font-mono text-[var(--text-muted)] uppercase tracking-wider">
              Contact Details
            </div>

            {/* Email Card */}
            <div className="editorial-card p-5 rounded-2xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-ink)] text-[var(--accent-lime)] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider">
                    Email
                  </div>
                  {hasValidEmail ? (
                    <a
                      href={`mailto:${email}`}
                      className="text-sm font-mono font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] transition-colors break-all"
                    >
                      {email}
                    </a>
                  ) : (
                    <span className="text-sm font-mono font-medium text-[var(--text-secondary)] break-all">
                      {email}
                    </span>
                  )}
                </div>
              </div>

              {hasValidEmail && (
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
              )}
            </div>

            {/* LinkedIn Card */}
            {hasValidLinkedin ? (
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-card p-5 rounded-2xl flex items-center justify-between group hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[var(--bg-ink)] text-[#F3F0E8] group-hover:bg-[var(--accent-lime)] group-hover:text-[var(--bg-ink)] flex items-center justify-center shrink-0 transition-colors">
                    <Linkedin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider">
                      LinkedIn
                    </div>
                    <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors truncate">
                      Connect on LinkedIn
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition-colors shrink-0" />
              </a>
            ) : (
              <div className="editorial-card p-5 rounded-2xl flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[var(--bg-ink)] text-[#F3F0E8] flex items-center justify-center shrink-0">
                  <Linkedin className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider">
                    LinkedIn
                  </div>
                  <div className="text-sm font-mono font-medium text-[var(--text-secondary)] break-all">
                    {linkedinUrl}
                  </div>
                </div>
              </div>
            )}

            {/* Location Card */}
            <div className="editorial-card p-5 rounded-2xl flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[var(--bg-ink)] text-[#F3F0E8] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider">
                  Location
                </div>
                <div className="text-sm font-mono font-medium text-[var(--text-secondary)]">
                  {location}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="editorial-card p-8 sm:p-10 rounded-2xl">
              <div className="mb-6">
                <h3 className="text-xl font-bold font-display text-[var(--text-primary)]">
                  Send a Message
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Share a brief note about your application, testing needs, or QA opportunity.
                </p>
              </div>

              {successMessage ? (
                <div className="p-8 rounded-xl bg-[var(--accent-lime)]/20 border border-[var(--accent-primary)]/30 space-y-3 text-center">
                  <CheckCircle2 className="w-10 h-10 text-[var(--accent-primary)] mx-auto" />
                  <div className="text-lg font-bold text-[var(--text-primary)] font-display">
                    Message Received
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
                        placeholder="Your full name"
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
                        placeholder="you@example.com"
                        className="w-full bg-[var(--bg-main)] border border-[var(--border-line)] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                      />
                    </div>
                  </div>

                  {/* Testing Service & Engagement Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-mono font-medium text-[var(--text-secondary)]">
                        Testing Focus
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
                        Inquiry Type
                      </label>
                      <select
                        value={formData.budget}
                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                        className="w-full bg-[var(--bg-main)] border border-[var(--border-line)] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                      >
                        {ENGAGEMENT_OPTIONS.map((b) => (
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
                        Company / Website
                      </label>
                      <input
                        type="text"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        placeholder="Optional"
                        className="w-full bg-[var(--bg-main)] border border-[var(--border-line)] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-mono font-medium text-[var(--text-secondary)]">
                        Timeline
                      </label>
                      <input
                        type="text"
                        value={formData.timeline}
                        onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                        placeholder="e.g. Flexible, upcoming release"
                        className="w-full bg-[var(--bg-main)] border border-[var(--border-line)] rounded-lg px-3.5 py-2.5 text-xs font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] focus:bg-[var(--bg-surface)] transition-colors"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono font-medium text-[var(--text-secondary)]">
                      Message & Testing Requirements *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Describe the website or application you'd like tested, key features to review, or the QA opportunity you'd like to discuss..."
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
                      <span>Sending message...</span>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Message</span>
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
