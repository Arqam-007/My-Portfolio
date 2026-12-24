import React from 'react';
import { Linkedin, Lock, ArrowUp } from 'lucide-react';
import { SiteSettings } from '../../types/index.ts';

interface FooterProps {
  settings: SiteSettings | null;
  onNavigateAdmin: () => void;
}

function isValidHttpUrl(value?: string): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  return /^https?:\/\/.+/i.test(trimmed);
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigateAdmin }) => {
  const currentYear = new Date().getFullYear();
  const displayName = settings?.name || 'Muhammad Umar';
  const displayTitle = settings?.title || 'QA Tester | Software Quality Assurance';
  const hasValidLinkedin = isValidHttpUrl(settings?.linkedinUrl);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-[var(--border-line)] bg-[var(--bg-ink)] py-14 text-[#F3F0E8]/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Footer Strip: Branding & Back to top */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-10 border-b border-[#F3F0E8]/10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <span className="font-display font-extrabold text-[#F3F0E8] text-lg tracking-wider uppercase">
                {displayName}
              </span>
              <span className="text-[#F3F0E8]/35" aria-hidden="true">/</span>
              <span className="text-xs font-mono text-[var(--accent-lime)] uppercase tracking-wider">
                {displayTitle}
              </span>
            </div>
            <p className="text-xs text-[#F3F0E8]/65 max-w-md leading-relaxed">
              Focused on careful software testing, structured test documentation, clear bug reporting, and dependable web application quality.
            </p>
          </div>

          {/* Back to top button */}
          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[var(--bg-ink-soft)] hover:bg-[var(--accent-lime)] border border-[#F3F0E8]/14 hover:border-[var(--accent-lime)] text-xs font-mono text-[#F3F0E8]/80 hover:text-[var(--bg-ink)] transition-all cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Middle Footer Strip: Navigation & Socials */}
        <div className="py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-[#F3F0E8]/10">
          {/* Quick Nav Links (Services, Projects, Contact only) */}
          <nav className="flex flex-wrap items-center gap-x-7 gap-y-2 text-xs font-mono" aria-label="Footer Navigation">
            <a href="#services" className="text-[#F3F0E8]/75 hover:text-[var(--accent-lime)] transition-colors">
              <span>Services</span>
            </a>
            <a href="#projects" className="text-[#F3F0E8]/75 hover:text-[var(--accent-lime)] transition-colors">
              <span>Projects</span>
            </a>
            <a href="#contact" className="text-[#F3F0E8]/75 hover:text-[var(--accent-lime)] transition-colors">
              <span>Contact</span>
            </a>
          </nav>

          {/* LinkedIn only when configured with a valid URL */}
          <div className="flex items-center gap-3">
            {hasValidLinkedin && (
              <a
                href={settings!.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1.5 text-[#F3F0E8]/75 hover:text-[var(--bg-ink)] rounded-lg bg-[var(--bg-ink-soft)] hover:bg-[var(--accent-lime)] border border-[#F3F0E8]/14 hover:border-[var(--accent-lime)] transition-all text-xs font-mono"
                title="LinkedIn Profile"
              >
                <Linkedin className="w-3.5 h-3.5" />
                <span>LinkedIn</span>
              </a>
            )}
          </div>
        </div>

        {/* Bottom Bar: Copyright & Intentional Admin Access */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-[#F3F0E8]/50">
          <div>
            © {currentYear} {displayName}. QA Tester Portfolio.
          </div>

          {/* Intentional Admin Access Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateAdmin}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-ink-soft)] hover:bg-[#27281F] border border-[#F3F0E8]/14 hover:border-[var(--accent-lime)]/50 text-[#F3F0E8]/75 hover:text-[#F3F0E8] transition-colors cursor-pointer group"
              title="Open CMS and administrative dashboard"
            >
              <Lock className="w-3 h-3 text-[var(--accent-lime)] group-hover:scale-110 transition-transform" />
              <span className="text-[11px] tracking-wide">CMS & Admin Portal</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
