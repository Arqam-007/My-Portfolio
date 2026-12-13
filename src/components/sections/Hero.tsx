import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { HeroScene } from '../3d/HeroScene.tsx';
import { SiteSettings } from '../../types/index.ts';

interface HeroProps {
  settings: SiteSettings | null;
}

export const Hero: React.FC<HeroProps> = ({ settings }) => {
  const portraitUrl = settings?.portraitUrl || '/assets/arqam-butt-portrait.png';
  const availabilityStatus = settings?.availabilityStatus || 'Available for New Projects';

  const portraitRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [hoveredLetter, setHoveredLetter] = useState<number | null>(null);

  const handleMouseMovePortrait = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!portraitRef.current) return;
    const rect = portraitRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const tiltX = ((y - centerY) / centerY) * -5;
    const tiltY = ((x - centerX) / centerX) * 5;
    setTilt({ x: tiltX, y: tiltY });
  };

  const handleMouseLeavePortrait = () => {
    setTilt({ x: 0, y: 0 });
  };

  const firstName = 'ARQAM';
  const lastName = 'BUTT';

  return (
    <section
      id="hero"
      className="relative min-h-[96vh] lg:min-h-screen flex flex-col justify-center pt-24 pb-16 overflow-hidden bg-[var(--bg-main)]"
    >
      {/* Subtle 3D Geometric Atmospheric Backdrop */}
      <HeroScene />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* Availability Indicator Row */}
        <div className="mb-6 flex items-center justify-between">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-line)] text-xs font-mono text-[var(--text-primary)] shadow-xs">
            <span className="inline-flex rounded-full h-2 w-2 bg-[var(--accent-primary)] ring-2 ring-[var(--accent-lime)]" />
            <span className="tracking-wide text-[11px] text-[var(--text-primary)] font-medium">
              {availabilityStatus}
            </span>
          </div>

          <div className="text-xs font-mono text-[var(--text-muted)] hidden sm:block">
            Based in Pakistan · Working Worldwide
          </div>
        </div>

        {/* 2-Column Grid: Text Left, Portrait Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: Monumental Branding & Typography */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Monumental Interactive Name Display */}
            <div className="mb-4 select-none group">
              <div className="text-[11px] font-mono tracking-[0.22em] text-[var(--accent-primary)] uppercase mb-1 font-semibold">
                Software Engineer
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
              Building Digital Products That Move{' '}
              <span className="editorial-mark text-[var(--text-primary)]">
                Businesses Forward.
              </span>
            </h1>

            {/* Supporting Description */}
            <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-relaxed mb-8 font-normal">
              Software Engineer specializing in modern web applications, mobile apps, backend systems, AI integrations, and cloud infrastructure.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto mb-10">
              <a
                href="#projects"
                className="btn-lime inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-xs font-mono uppercase tracking-wider"
              >
                <span>Explore Projects</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </a>

              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[var(--bg-ink)] hover:bg-[#23251B] text-[#F3F0E8] font-semibold text-xs font-mono uppercase tracking-wider border border-[var(--bg-ink)] shadow-sm transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>Let's Build Something</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent-lime)]" />
              </a>
            </div>

            {/* Quick Expertise Anchor Strip */}
            <div className="pt-6 border-t border-[var(--border-line)] w-full flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-[var(--text-muted)]">
              <span className="text-[var(--text-primary)] font-semibold">Core Services:</span>
              <a href="#services" className="hover:text-[var(--accent-primary)] transition-colors">
                Web Development
              </a>
              <span aria-hidden="true">·</span>
              <a href="#services" className="hover:text-[var(--accent-primary)] transition-colors">
                Mobile Apps
              </a>
              <span aria-hidden="true">·</span>
              <a href="#services" className="hover:text-[var(--accent-primary)] transition-colors">
                Backend & APIs
              </a>
              <span aria-hidden="true">·</span>
              <a href="#services" className="hover:text-[var(--accent-primary)] transition-colors">
                DevOps
              </a>
              <span aria-hidden="true">·</span>
              <a href="#services" className="hover:text-[var(--accent-primary)] transition-colors">
                Game Development
              </a>
            </div>
          </div>

          {/* Right Column: High-End Editorial Portrait Display */}
          <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
            <div
              ref={portraitRef}
              onMouseMove={handleMouseMovePortrait}
              onMouseLeave={handleMouseLeavePortrait}
              className="relative w-full max-w-[340px] sm:max-w-[380px] select-none"
              style={{ perspective: '1000px' }}
            >
              {/* Soft Electric Lime Halo inspired by reference */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-full bg-[radial-gradient(closest-side,rgba(200,255,61,0.38),rgba(200,255,61,0)_75%)] blur-2xl"
              />

              {/* Back ambient frame */}
              <div
                className="relative rounded-2xl p-2.5 bg-[var(--bg-surface)] border border-[var(--border-line)] shadow-[0_24px_50px_-20px_rgba(20,21,15,0.28)] transition-transform duration-200 ease-out will-change-transform"
                style={{
                  transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`
                }}
              >
                {/* Photo frame */}
                <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-subtle)]">
                  <img
                    src={portraitUrl}
                    alt="Arqam Butt — Software Engineer"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top filter contrast-[1.03]"
                  />
                  {/* Subtle bottom contrast scrim */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#14150F]/85 via-transparent to-transparent opacity-90 pointer-events-none" />

                  {/* Caption banner */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-mono bg-[#14150F]/92 backdrop-blur-md px-3.5 py-2.5 rounded-lg border border-[#F3F0E8]/15 text-[#F3F0E8]">
                    <div>
                      <span className="font-semibold block text-[#F3F0E8]">Arqam Butt</span>
                      <span className="text-[10px] text-[#F3F0E8]/65">Full-Stack & Cloud Engineer</span>
                    </div>
                    <span className="text-[10px] text-[var(--accent-lime)] uppercase tracking-wider font-semibold">
                      Verified
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
