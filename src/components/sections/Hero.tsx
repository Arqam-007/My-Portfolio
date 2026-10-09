import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Sparkles, CheckCircle2, ShieldCheck, ExternalLink } from 'lucide-react';
import { HeroScene } from '../3d/HeroScene.tsx';
import { SiteSettings } from '../../types/index.ts';

interface HeroProps {
  settings: SiteSettings | null;
}

export const Hero: React.FC<HeroProps> = ({ settings }) => {
  const completedProjects = settings?.completedProjects ?? 120;
  const satisfiedClients = settings?.satisfiedClients ?? 85;
  const fiverrUrl = settings?.fiverrUrl || 'https://www.fiverr.com';
  const portraitUrl = settings?.portraitUrl || '/assets/arqam-butt-portrait.png';

  const portraitFrameRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHoveringPortrait, setIsHoveringPortrait] = useState(false);

  const handleMouseMovePortrait = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!portraitFrameRef.current) return;
    const rect = portraitFrameRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const tiltX = ((y - centerY) / centerY) * -8;
    const tiltY = ((x - centerX) / centerX) * 8;
    setTilt({ x: tiltX, y: tiltY });
  };

  const handleMouseLeavePortrait = () => {
    setIsHoveringPortrait(false);
    setTilt({ x: 0, y: 0 });
  };

  return (
    <section className="relative min-h-[96vh] lg:min-h-screen flex items-center justify-center pt-28 pb-16 overflow-hidden">
      {/* 3D Background Environment & Interactive Network */}
      <HeroScene />

      {/* Hero Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* LEFT: Text & CTAs */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Availability & Role Badge */}
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-md mb-6 shadow-inner">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-mono font-medium text-zinc-300">
                {settings?.availabilityStatus || 'Available for New Projects'}
              </span>
              <span className="text-zinc-600">·</span>
              <span className="text-xs text-indigo-300 font-medium tracking-wide uppercase">
                {settings?.roleLabel || 'SOFTWARE ENGINEER • FREELANCER'}
              </span>
              <span className="text-zinc-600 hidden sm:inline">·</span>
              <span className="text-xs text-zinc-400 font-mono hidden sm:inline">
                Independent or Team Backed
              </span>
            </div>

            {/* Large Cinematic Headline */}
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-white leading-[1.08] text-balance mb-6">
              {settings?.heroHeadline || 'Building Digital Products That Move Businesses Forward.'}
            </h1>

            {/* Supporting Text */}
            <p className="text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed font-normal mb-8">
              {settings?.heroSubtitle ||
                'Software Engineer specializing in modern web applications, mobile apps, backend systems, AI integrations and cloud infrastructure.'}
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto mb-10">
              <a
                href="#projects"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-xl shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Explore My Work</span>
                <ArrowDown className="w-4 h-4" />
              </a>

              <a
                href="#contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 text-zinc-100 font-semibold text-sm border border-white/10 hover:border-white/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <span>Let's Build Something</span>
                <ArrowUpRight className="w-4 h-4 text-indigo-400" />
              </a>
            </div>

            {/* Trust Indicators */}
            <div className="w-full pt-6 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-3 gap-4 text-left">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="w-2 h-2 rounded-full bg-indigo-400 mt-2 shrink-0" />
                <div>
                  <div className="text-xl sm:text-2xl font-bold font-display text-white tabular-nums">
                    {completedProjects}+
                  </div>
                  <div className="text-xs text-zinc-400 font-medium">Completed Projects</div>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <div className="w-2 h-2 rounded-full bg-emerald-400 mt-2 shrink-0" />
                <div>
                  <div className="text-xl sm:text-2xl font-bold font-display text-white tabular-nums">
                    {satisfiedClients}+
                  </div>
                  <div className="text-xs text-zinc-400 font-medium">Global Clients</div>
                </div>
              </div>

              <a
                href={fiverrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="col-span-2 sm:col-span-1 flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-green-500/40 hover:bg-green-500/5 transition-colors group"
              >
                <div className="w-2 h-2 rounded-full bg-green-500 mt-2 shrink-0" />
                <div className="flex-1">
                  <div className="text-sm font-bold font-display text-white flex items-center justify-between">
                    <span>Fiverr Pro</span>
                    <ExternalLink className="w-3.5 h-3.5 text-zinc-500 group-hover:text-green-400 transition-colors" />
                  </div>
                  <div className="text-xs text-green-400/90 font-medium">Verified Track Record</div>
                </div>
              </a>
            </div>
          </div>

          {/* RIGHT: Sophisticated 3D Portrait Presentation */}
          <div className="lg:col-span-5 flex items-center justify-center lg:justify-end">
            <div
              ref={portraitFrameRef}
              onMouseMove={handleMouseMovePortrait}
              onMouseEnter={() => setIsHoveringPortrait(true)}
              onMouseLeave={handleMouseLeavePortrait}
              className="relative perspective-1000 p-4 select-none cursor-pointer group"
            >
              {/* Outer Glowing Holographic Halo */}
              <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600/30 via-cyan-500/20 to-indigo-500/30 rounded-[48px] blur-3xl opacity-75 group-hover:opacity-100 transition-opacity pointer-events-none" />

              {/* Floating 3D Frame */}
              <div
                className="relative w-[300px] sm:w-[360px] lg:w-[390px] aspect-[4/5] rounded-[38px] p-2 bg-gradient-to-b from-white/20 via-white/5 to-white/10 backdrop-blur-2xl border border-white/20 shadow-2xl shadow-indigo-950/60 transition-transform duration-200 ease-out will-change-transform overflow-hidden"
                style={{
                  transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(${
                    isHoveringPortrait ? 1.02 : 1
                  }, ${isHoveringPortrait ? 1.02 : 1}, 1)`
                }}
              >
                {/* Organic Inner Container */}
                <div className="relative w-full h-full rounded-[30px] overflow-hidden bg-black/90">
                  {/* Official Portrait */}
                  <img
                    src={portraitUrl}
                    alt="Arqam Butt, Software Engineer"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Ambient Lighting Gradients */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-transparent to-transparent opacity-60" />

                  {/* Animated Traveling Light Sweep around border */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.08] to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 pointer-events-none" />

                  {/* Floating Tech Badges within frame */}
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] font-mono bg-black/75 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/15 text-zinc-200 shadow-lg">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                      <span className="font-semibold text-white">Arqam Butt</span>
                    </div>
                    <span className="text-zinc-400">Full-Stack · Cloud · AI</span>
                  </div>
                </div>
              </div>

              {/* Satellite Floating Badges (Subtle Depth Parallax) */}
              <div
                className="hidden sm:flex absolute -top-2 -left-6 px-3.5 py-2 rounded-xl bg-[#0e111a]/90 backdrop-blur-xl border border-white/15 text-xs font-mono text-zinc-200 shadow-xl items-center gap-2 transition-transform duration-300"
                style={{
                  transform: `translate3d(${tilt.y * -1.2}px, ${tilt.x * -1.2}px, 0)`
                }}
              >
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <span>Web & Mobile Systems</span>
              </div>

              <div
                className="hidden sm:flex absolute -bottom-2 -right-4 px-3.5 py-2 rounded-xl bg-[#0e111a]/90 backdrop-blur-xl border border-white/15 text-xs font-mono text-zinc-200 shadow-xl items-center gap-2 transition-transform duration-300"
                style={{
                  transform: `translate3d(${tilt.y * 1.4}px, ${tilt.x * 1.4}px, 0)`
                }}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Production Cloud & DevOps</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
