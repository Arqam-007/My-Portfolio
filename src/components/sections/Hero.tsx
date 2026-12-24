import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  CheckSquare,
  ClipboardCheck,
  Bug,
  Compass
} from 'lucide-react';
import { HeroScene } from '../3d/HeroScene.tsx';
import { SiteSettings } from '../../types/index.ts';

interface HeroProps {
  settings: SiteSettings | null;
}

export const Hero: React.FC<HeroProps> = ({ settings }) => {
  const customPortrait =
    settings?.portraitUrl &&
    !settings.portraitUrl.includes('arqam-butt-portrait')
      ? settings.portraitUrl
      : '';

  const availabilityStatus =
    settings?.availabilityStatus || 'Open to QA Opportunities';
  const locationText = settings?.location || '[City, Country]';
  const displayName = settings?.name || 'Muhammad Umar';
  const displayTitle = settings?.title || 'QA Tester | Software Quality Assurance';
  const description =
    settings?.heroSubtitle ||
    "Hello, I'm Muhammad Umar, a motivated QA Tester passionate about software quality, identifying issues, and creating better user experiences. I enjoy exploring applications from a user's perspective to ensure every feature works as expected.";

  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hoveredLetter, setHoveredLetter] = useState<number | null>(null);

  const handleMouseMoveCard = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const tiltX = ((y - centerY) / centerY) * -5;
    const tiltY = ((x - centerX) / centerX) * 5;
    setTilt({ x: tiltX, y: tiltY });
  };

  const handleMouseLeaveCard = () => {
    setTilt({ x: 0, y: 0 });
  };

  const nameParts = displayName.trim().toUpperCase().split(/\s+/);
  const firstName = nameParts[0] || 'MUHAMMAD';
  const lastName = nameParts.slice(1).join(' ') || 'UMAR';

  const qaPillars = [
    {
      icon: CheckSquare,
      label: 'Functional & Smoke Testing',
      note: 'User workflows, forms & requirements'
    },
    {
      icon: ClipboardCheck,
      label: 'Test Case Design',
      note: 'Positive, negative & boundary checks'
    },
    {
      icon: Compass,
      label: 'Exploratory & UI Testing',
      note: 'Navigation, usability & responsiveness'
    },
    {
      icon: Bug,
      label: 'Bug Reporting',
      note: 'Clear steps, expected vs. actual results'
    }
  ];

  return (
    <section
      id="hero"
      className="relative min-h-[96vh] lg:min-h-screen flex flex-col justify-center pt-24 pb-16 overflow-hidden bg-[var(--bg-main)]"
    >
      {/* Subtle 3D Geometric Atmospheric Backdrop */}
      <HeroScene />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Availability Indicator Row */}
        <div className="mb-6 flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-line)] text-xs font-mono text-[var(--text-primary)] shadow-xs">
            <span className="inline-flex rounded-full h-2 w-2 bg-[var(--accent-primary)] ring-2 ring-[var(--accent-lime)]" />
            <span className="tracking-wide text-[11px] text-[var(--text-primary)] font-medium">
              {availabilityStatus}
            </span>
          </div>

          <div className="text-xs font-mono text-[var(--text-muted)] hidden sm:block">
            {locationText}
          </div>
        </div>

        {/* 2-Column Grid: Text Left, Editorial QA Card (or uploaded portrait) Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: Monumental Branding & Typography */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Monumental Interactive Name Display */}
            <div className="mb-4 select-none group">
              <div className="text-[11px] font-mono tracking-[0.22em] text-[var(--accent-primary)] uppercase mb-1 font-semibold">
                {displayTitle}
              </div>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 font-display font-black text-4xl sm:text-6xl lg:text-7xl tracking-tighter text-[var(--text-primary)]">
                <div className="flex">
                  {firstName.split('').map((char, index) => (
                    <span
                      key={index}
                      onMouseEnter={() => setHoveredLetter(index)}
                      onMouseLeave={() => setHoveredLetter(null)}
                      className={`inline-block transition-transform duration-200 cursor-default ${
                        hoveredLetter === index
                          ? 'text-[var(--accent-primary)] -translate-y-1 scale-105'
                          : 'hover:text-[var(--accent-primary)]'
                      }`}
                    >
                      {char}
                    </span>
                  ))}
                </div>
                <div className="flex">
                  {lastName.split('').map((char, index) => {
                    const idx = firstName.length + index;
                    return (
                      <span
                        key={idx}
                        onMouseEnter={() => setHoveredLetter(idx)}
                        onMouseLeave={() => setHoveredLetter(null)}
                        className={`inline-block transition-transform duration-200 cursor-default ${
                          hoveredLetter === idx
                            ? 'text-[var(--accent-primary)] -translate-y-1 scale-105'
                            : 'hover:text-[var(--accent-primary)]'
                        }`}
                      >
                        {char}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Main Headline */}
            <h1 className="font-display font-extrabold text-2xl sm:text-4xl lg:text-[2.75rem] tracking-tight text-[var(--text-primary)] leading-[1.14] mb-6 text-balance">
              Ensuring Software Quality Through{' '}
              <span className="editorial-mark text-[var(--text-primary)]">
                Careful Testing.
              </span>
            </h1>

            {/* Supporting Description */}
            <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-relaxed mb-8 font-normal">
              {description}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto mb-10">
              <a
                href="#services"
                className="btn-lime inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-xs font-mono uppercase tracking-wider"
              >
                <span>View My Services</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </a>

              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[var(--bg-ink)] hover:bg-[#23251B] text-[#F3F0E8] font-semibold text-xs font-mono uppercase tracking-wider border border-[var(--bg-ink)] shadow-sm transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Contact Me</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent-lime)]" />
              </a>
            </div>

            {/* Quick QA Focus Anchor Strip */}
            <div className="pt-6 border-t border-[var(--border-line)] w-full flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-[var(--text-muted)]">
              <span className="text-[var(--text-primary)] font-semibold">Focus Areas:</span>
              <a href="#services" className="hover:text-[var(--accent-primary)] transition-colors">
                Functional Testing
              </a>
              <span aria-hidden="true">·</span>
              <a href="#services" className="hover:text-[var(--accent-primary)] transition-colors">
                Smoke &amp; Regression
              </a>
              <span aria-hidden="true">·</span>
              <a href="#services" className="hover:text-[var(--accent-primary)] transition-colors">
                Test Case Design
              </a>
              <span aria-hidden="true">·</span>
              <a href="#services" className="hover:text-[var(--accent-primary)] transition-colors">
                Bug Reporting
              </a>
              <span aria-hidden="true">·</span>
              <a href="#services" className="hover:text-[var(--accent-primary)] transition-colors">
                Basic API Testing
              </a>
            </div>
          </div>

          {/* Right Column: Uploaded Portrait OR Editorial QA Focus Card */}
          <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
            <div
              ref={cardRef}
              onMouseMove={handleMouseMoveCard}
              onMouseLeave={handleMouseLeaveCard}
              className="relative w-full max-w-[360px] sm:max-w-[390px] select-none"
              style={{ perspective: '1000px' }}
            >
              {/* Soft Electric Lime Halo */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(closest-side,rgba(200,255,61,0.38),rgba(200,255,61,0)_75%)] blur-2xl"
              />

              {/* Tilted Editorial Frame */}
              <div
                className="relative rounded-2xl p-2.5 bg-[var(--bg-surface)] border border-[var(--border-line)] shadow-[0_24px_50px_-20px_rgba(20,21,15,0.28)] transition-transform duration-200 ease-out will-change-transform"
                style={{
                  transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`
                }}
              >
                {customPortrait ? (
                  <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
                    <img
                      src={customPortrait}
                      alt={`${displayName} — ${displayTitle}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top filter contrast-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#14150F]/85 via-transparent to-transparent opacity-90 pointer-events-none" />
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-mono bg-[#14150F]/92 backdrop-blur-md px-3.5 py-2.5 rounded-lg border border-[#F3F0E8]/15 text-[#F3F0E8]">
                      <div>
                        <span className="font-semibold block text-[#F3F0E8]">{displayName}</span>
                        <span className="text-[10px] text-[#F3F0E8]/65">{displayTitle}</span>
                      </div>
                      <span className="text-[10px] text-[var(--accent-lime)] uppercase tracking-wider font-semibold">
                        QA Focus
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="relative rounded-xl bg-[var(--bg-ink)] text-[#F3F0E8] p-6 sm:p-7 flex flex-col justify-between min-h-[410px] overflow-hidden border border-[#14150F]">
                    {/* Subtle geometric corner grid */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 opacity-[0.07] bg-[radial-gradient(#C8FF3D_1px,transparent_1px)] [background-size:20px_20px]"
                    />

                    <div className="relative z-10 flex items-center justify-between pb-5 border-b border-[#F3F0E8]/12">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[var(--accent-lime)] text-[var(--bg-ink)] font-display font-black text-base flex items-center justify-center shadow-sm">
                          MU
                        </div>
                        <div>
                          <div className="font-display font-bold text-sm text-[#F3F0E8]">
                            {displayName}
                          </div>
                          <div className="text-[11px] font-mono text-[var(--accent-lime)]">
                            {displayTitle}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#F3F0E8]/55">
                        QA
                      </span>
                    </div>

                    {/* Structured QA Pillars Checklist */}
                    <div className="relative z-10 my-6 space-y-3.5">
                      <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#F3F0E8]/55">
                        Testing Approach
                      </div>
                      {qaPillars.map((pillar) => {
                        const Icon = pillar.icon;
                        return (
                          <div
                            key={pillar.label}
                            className="flex items-start gap-3 p-3 rounded-xl bg-[#1C1D16] border border-[#F3F0E8]/10"
                          >
                            <div className="w-8 h-8 rounded-lg bg-[#26281E] text-[var(--accent-lime)] flex items-center justify-center shrink-0">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#F3F0E8]">
                                {pillar.label}
                              </div>
                              <div className="text-[11px] text-[#F3F0E8]/60 leading-snug">
                                {pillar.note}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="relative z-10 pt-4 border-t border-[#F3F0E8]/12 flex items-center justify-between text-[11px] font-mono text-[#F3F0E8]/65">
                      <span>Tools: Jira · Postman · DevTools</span>
                      <span className="text-[var(--accent-lime)] font-semibold">User-First</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
