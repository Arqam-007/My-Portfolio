import React, { useState } from 'react';
import {
  ChevronRight,
  CheckCircle,
  X,
  Layers,
  Sparkles,
  Terminal,
  Cpu,
  Globe,
  Users,
  ShieldCheck
} from 'lucide-react';
import { AboutData, SiteSettings } from '../../types/index.ts';

interface AboutProps {
  about: AboutData | null;
  settings: SiteSettings | null;
}

interface OrbitalTech {
  name: string;
  category: string;
  description: string;
  delay: number;
}

const ORBITAL_TECHS: OrbitalTech[] = [
  { name: 'React / Next.js', category: 'Frontend', description: 'SSR, App Router, high-throughput web architecture', delay: 0 },
  { name: 'Node.js / Express', category: 'Backend', description: 'Event-driven APIs, microservices, WebSocket channels', delay: 1.2 },
  { name: 'React Native', category: 'Mobile', description: 'Cross-platform iOS & Android apps with native performance', delay: 2.4 },
  { name: 'Flutter', category: 'Mobile', description: 'Dart mobile engine, offline cache, clean UI animations', delay: 3.6 },
  { name: 'Docker', category: 'DevOps', description: 'Zero-drift containerization for reproducible deployments', delay: 4.8 },
  { name: 'Kubernetes', category: 'Cloud', description: 'Cluster orchestration, auto-scaling, ingress load balancing', delay: 6.0 },
  { name: 'AWS & GCP', category: 'Cloud', description: 'Cloud infrastructure, serverless lambdas, S3, RDS, IAM', delay: 7.2 },
  { name: 'PostgreSQL & MongoDB', category: 'Database', description: 'ACID transactions, spatial queries, indexing optimizations', delay: 8.4 },
  { name: 'AI Integrations', category: 'AI', description: 'LLMs, computer vision, vector search, workflow automation', delay: 9.6 },
  { name: 'Unity Engine', category: 'Interactive', description: 'Real-time 3D simulation, interactive physics, games', delay: 10.8 }
];

export const About: React.FC<AboutProps> = ({ about, settings }) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [hoveredTech, setHoveredTech] = useState<OrbitalTech | null>(null);

  const portraitUrl = settings?.portraitUrl || '/assets/arqam-butt-portrait.png';

  return (
    <section id="about" className="py-24 relative border-t border-white/[0.06] bg-[#090a0f] overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-96 h-96 bg-indigo-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 tracking-wider uppercase mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>3D Engineering Identity</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight">
              About Arqam Butt
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md font-normal leading-relaxed">
            Bridging complex product requirements with maintainable software design and production cloud delivery.
          </p>
        </div>

        {/* 3D Identity Showcase & Narrative */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
          {/* Left Column: 3D Orbital Technology Ring & Portrait Presentation */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div className="relative w-full max-w-[460px] aspect-square flex items-center justify-center">
              {/* Outer Orbital Orbit Ring */}
              <div className="absolute inset-4 rounded-full border border-dashed border-white/10 animate-[spin_60s_linear_infinite] pointer-events-none" />
              <div className="absolute inset-16 rounded-full border border-indigo-500/10 pointer-events-none" />

              {/* Central Technical Portrait */}
              <div className="relative z-10 w-48 sm:w-56 aspect-square rounded-full p-2 bg-gradient-to-b from-indigo-500/30 to-cyan-500/10 backdrop-blur-xl border border-white/20 shadow-2xl shadow-indigo-950/50">
                <div className="w-full h-full rounded-full overflow-hidden bg-black/80 relative">
                  <img
                    src={portraitUrl}
                    alt="Arqam Butt"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090a0f]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-0 right-0 text-center text-[10px] font-mono text-indigo-300 font-semibold">
                    Arqam Butt
                  </div>
                </div>
              </div>

              {/* Orbital Technology Cards arranged in 3D circle */}
              {ORBITAL_TECHS.map((tech, i) => {
                const total = ORBITAL_TECHS.length;
                const angle = (i / total) * 2 * Math.PI;
                const radius = 175; // px from center
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;

                return (
                  <div
                    key={tech.name}
                    onMouseEnter={() => setHoveredTech(tech)}
                    onMouseLeave={() => setHoveredTech(null)}
                    className="absolute cursor-pointer group z-20 transition-all duration-300 hover:scale-110"
                    style={{
                      transform: `translate(${x}px, ${y}px)`
                    }}
                  >
                    <div className="px-2.5 py-1 rounded-lg bg-[#0e111a]/95 border border-white/15 hover:border-indigo-400/60 shadow-lg backdrop-blur-md text-[11px] font-mono text-zinc-300 hover:text-white transition-all whitespace-nowrap flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 group-hover:bg-cyan-400" />
                      <span>{tech.name}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Hovered Tech Detail Display */}
            <div className="h-14 mt-4 w-full max-w-md text-center flex flex-col items-center justify-center">
              {hoveredTech ? (
                <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 backdrop-blur-md w-full animate-in fade-in duration-200">
                  <span className="text-xs font-bold text-white mr-2">{hoveredTech.name}:</span>
                  <span className="text-xs font-mono text-indigo-300">{hoveredTech.description}</span>
                </div>
              ) : (
                <div className="text-xs font-mono text-zinc-500">
                  Hover over any technology node to inspect architectural domain
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Narrative Story & Engineering Pillars */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white/[0.02] border border-white/[0.08] rounded-2xl p-6 sm:p-8 space-y-6">
              <p className="text-base sm:text-lg text-zinc-200 leading-relaxed font-normal">
                {about?.intro ||
                  'Senior Software Engineer with extensive experience designing and deploying robust, scalable digital systems for international clients, funded startups, and established enterprises.'}
              </p>

              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                {about?.bio ||
                  'I specialize in bridging the gap between business objectives and engineering excellence. Whether crafting high-performance React and Next.js applications, building native and cross-platform mobile apps, or deploying containerized cloud backends, I deliver production software built for longevity.'}
              </p>

              <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center gap-4">
                <button
                  onClick={() => setModalOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-sm transition-colors focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <span>More About Me</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-200 font-medium text-sm border border-white/10 transition-colors"
                >
                  <span>Discuss a Project</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Built for Real-World Results / Why Work With Me */}
        <div className="pt-12 border-t border-white/[0.08] space-y-8">
          {/* Section Heading */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                <span>WHY WORK WITH ME • CLIENT VALUE FIRST</span>
              </div>
              <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-display text-white tracking-tight">
                Built for Real-World Results
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-lg font-normal leading-relaxed">
              Engineering solutions designed to solve commercial problems, accelerate time-to-market, and scale reliably in production.
            </p>
          </div>

          {/* 4 Feature Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* 1. Practical Experience & Direct Delivery */}
            <div className="p-6 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 hover:border-indigo-500/40 transition-all duration-300 group flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-indigo-400 mb-1">
                  Direct Ownership
                </div>
                <h4 className="text-base font-semibold text-white mb-2 group-hover:text-indigo-200 transition-colors">
                  Hands-On Senior Engineering
                </h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  You work directly with a seasoned software engineer who writes and reviews the code. No middle management, no lost requirements—just direct technical accountability and rapid turnaround.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 text-[11px] font-mono text-zinc-500 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>120+ successful project deliveries</span>
              </div>
            </div>

            {/* 2. Full-Stack, Mobile, AI & Cloud Breadth */}
            <div className="p-6 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 hover:border-cyan-500/40 transition-all duration-300 group flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-110 transition-transform">
                  <Layers className="w-5 h-5" />
                </div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-cyan-400 mb-1">
                  Complete Breadth
                </div>
                <h4 className="text-base font-semibold text-white mb-2 group-hover:text-cyan-200 transition-colors">
                  Web, Mobile, AI & Cloud
                </h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Unified competency spanning responsive React/Next.js frontends, cross-platform iOS & Android mobile apps, scalable Node.js microservices, and practical AI workflow automations.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 text-[11px] font-mono text-zinc-500 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>Cross-stack architecture synergy</span>
              </div>
            </div>

            {/* 3. Scalable Professional Development Team */}
            <div className="p-6 rounded-2xl bg-gradient-to-b from-indigo-950/20 to-white/[0.02] hover:from-indigo-950/30 hover:to-white/[0.04] border border-indigo-500/25 hover:border-indigo-400/50 transition-all duration-300 group flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
              <div>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-300 mb-4 group-hover:scale-110 transition-transform">
                  <Users className="w-5 h-5" />
                </div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-indigo-300 mb-1 flex items-center gap-1.5">
                  <span>Scalable Delivery</span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-semibold">Extended</span>
                </div>
                <h4 className="text-base font-semibold text-white mb-2 group-hover:text-indigo-200 transition-colors">
                  Backed by a Skilled Team
                </h4>
                <p className="text-xs text-zinc-300/90 leading-relaxed">
                  Arqam leads every engagement as lead engineer and architect, with the flexible capacity to mobilize a vetted professional team of UI/UX designers, mobile specialists, and QA engineers whenever accelerated timelines or broader scopes require it.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-indigo-500/20 text-[11px] font-mono text-indigo-300 flex items-center gap-1.5 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                <span>Solo agility or full squad power</span>
              </div>
            </div>

            {/* 4. Predictable, Client-Centric Value */}
            <div className="p-6 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/10 hover:border-emerald-500/40 transition-all duration-300 group flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 mb-1">
                  Production Rigor
                </div>
                <h4 className="text-base font-semibold text-white mb-2 group-hover:text-emerald-200 transition-colors">
                  Clean Code & Swift Delivery
                </h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Clear sprint milestones, continuous demo environments, thorough documentation, and clean architecture that your in-house team can easily maintain and extend long after launch.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/5 text-[11px] font-mono text-zinc-500 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Zero legacy debt · Enterprise-ready</span>
              </div>
            </div>
          </div>

          {/* Flexible Engagement Callout Banner */}
          <div className="p-6 sm:p-7 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-[#0e111a] to-cyan-950/20 border border-white/10 backdrop-blur-xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base sm:text-lg font-bold text-white font-display">
                  Solo Senior Agility or Multi-Disciplinary Team Execution
                </h4>
                <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
                  Need a single dedicated engineer to own an MVP or complex backend? You have Arqam. Need an end-to-end team for parallel web, mobile, design, and QA workstreams? Arqam coordinates with his trusted professional network to deliver without administrative friction.
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-3">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs shadow-md shadow-indigo-600/25 transition-all hover:scale-[1.02]"
              >
                <span>Discuss Your Project</span>
                <ChevronRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="bg-[#0e111a] border border-white/10 rounded-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <h3 className="text-2xl font-bold font-display text-white">
                  Arqam Butt — Technical Profile
                </h3>
                <p className="text-xs text-zinc-400 font-mono mt-1">
                  Software Engineer · Full-Stack, Mobile & Cloud Specialist
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-zinc-300 leading-relaxed">
              <h4 className="text-base font-semibold text-white">Remote Collaboration & Engineering Delivery</h4>
              <p>
                Working remotely with international clients requires proactive communication, dependable delivery, and clean documentation. Every engagement is organized around transparent milestones, clear architecture diagrams, and continuous demo access.
              </p>

              <h4 className="text-base font-semibold text-white">Key Highlights & Competencies</h4>
              <ul className="space-y-2">
                {(about?.highlights || [
                  'End-to-end architecture from discovery and system design to production cloud deployment',
                  'High reliability with CI/CD pipelines, containerization, and automated test coverage',
                  'Direct client collaboration with agile sprints, transparent milestones, and clear documentation',
                  'Capable of leading independent engineering efforts or coordinating with specialized development teams'
                ]).map((highlight, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>

              <h4 className="text-base font-semibold text-white">Full Technology Inventory</h4>
              <p className="text-xs font-mono text-zinc-400 bg-black/40 p-3 rounded-lg border border-white/5">
                React, Next.js, TypeScript, JavaScript, Node.js, Express, NestJS, React Native, Flutter, Expo, MongoDB, PostgreSQL, Firebase, Supabase, Redis, Docker, Kubernetes, AWS, GitHub Actions, Tailwind CSS, Three.js, Unity, WebSockets, REST & GraphQL.
              </p>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700 text-sm font-medium"
              >
                Close
              </button>
              <a
                href="#contact"
                onClick={() => setModalOpen(false)}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold"
              >
                Get in Touch
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
