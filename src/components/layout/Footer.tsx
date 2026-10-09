import React from 'react';
import { Github, Linkedin, ExternalLink, Terminal, ArrowUp } from 'lucide-react';
import { SiteSettings } from '../../types/index.ts';

interface FooterProps {
  settings: SiteSettings | null;
  onNavigateAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigateAdmin }) => {
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-white/[0.08] bg-[#07080b] py-14 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-12 border-b border-white/[0.06]">
          {/* Brand info */}
          <div className="space-y-2 max-w-sm">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-white text-lg tracking-wider">
                {settings?.name || 'ARQAM BUTT'}
              </span>
              <span className="text-zinc-600">·</span>
              <span className="text-xs font-mono text-indigo-400">
                {settings?.title || 'Software Engineer'}
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed font-normal">
              Designing and engineering scalable digital systems, cross-platform mobile apps, and robust cloud infrastructure for international clients.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-400">
            <a href="#about" className="hover:text-white transition-colors">
              About
            </a>
            <a href="#services" className="hover:text-white transition-colors">
              Services
            </a>
            <a href="#projects" className="hover:text-white transition-colors">
              Projects
            </a>
            <a href="#skills" className="hover:text-white transition-colors">
              Skills
            </a>
            <a href="#process" className="hover:text-white transition-colors">
              Process
            </a>
            <a href="#testimonials" className="hover:text-white transition-colors">
              Testimonials
            </a>
            <a href="#contact" className="hover:text-white transition-colors">
              Contact
            </a>
          </div>

          {/* Social and Top */}
          <div className="flex items-center gap-3">
            {settings?.fiverrUrl && (
              <a
                href={settings.fiverrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1.5 rounded-lg bg-[#1dbf73]/10 hover:bg-[#1dbf73]/20 border border-[#1dbf73]/20 text-[#1dbf73] text-xs font-semibold flex items-center gap-1 transition-colors"
              >
                <span>Fiverr</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {settings?.githubUrl && (
              <a
                href={settings.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
                title="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
            )}
            {settings?.linkedinUrl && (
              <a
                href={settings.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
                title="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            <button
              onClick={scrollToTop}
              className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors ml-2"
              title="Back to top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom copyright and admin access */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500">
          <div>
            © {currentYear} {settings?.name || 'Arqam Butt'}. All rights reserved.
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onNavigateAdmin}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] text-zinc-400 hover:text-white border border-white/5 hover:border-indigo-500/30 transition-all font-mono text-xs shadow-sm"
            >
              <Terminal className="w-3.5 h-3.5 text-indigo-400" />
              <span>Admin Console</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
