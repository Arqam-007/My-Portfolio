import React, { useState, useEffect } from 'react';
import { Menu, X } from 'lucide-react';
import { SiteSettings } from '../../types/index.ts';

interface NavbarProps {
  settings: SiteSettings | null;
}

export const Navbar: React.FC<NavbarProps> = ({ settings }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 25);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Services', href: '#services' },
    { label: 'Projects', href: '#projects' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#F3F0E8]/92 backdrop-blur-md border-b border-[var(--border-line)] py-3 shadow-[0_8px_24px_-16px_rgba(20,21,15,0.18)]'
          : 'bg-transparent py-5 sm:py-6 border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
        {/* Zone 1: Wordmark & Role */}
        <a
          href="#"
          className="flex items-center gap-3 shrink-0 group focus-visible:outline-none rounded-md"
        >
          <div className="flex flex-col">
            <span className="font-display font-extrabold text-sm sm:text-base tracking-wider text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors uppercase whitespace-nowrap">
              {settings?.name || 'Muhammad Umar'}
            </span>
            <span className="text-[10px] font-mono text-[var(--text-muted)] tracking-wider uppercase whitespace-nowrap">
              {settings?.title || 'QA Tester | Software Quality Assurance'}
            </span>
          </div>
        </a>

        {/* Zone 2: Editorial navigation links (Services, Projects, Contact only) */}
        <nav
          className="hidden md:flex items-center gap-8 text-xs font-mono"
          aria-label="Main Navigation"
        >
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="relative text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors py-1 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[var(--accent-lime)] hover:after:w-full after:transition-all after:duration-200"
            >
              <span className="tracking-wide font-medium">{link.label}</span>
            </a>
          ))}
        </nav>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[#14150F]/5 rounded-lg transition-colors"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[var(--bg-main)] border-b border-[var(--border-line)] px-4 pt-3 pb-5 shadow-lg">
          <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center px-3 py-2.5 text-xs font-mono font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] rounded-lg transition-colors"
              >
                <span>{link.label}</span>
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};
