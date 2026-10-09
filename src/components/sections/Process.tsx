import React from 'react';
import {
  Compass,
  FileCode,
  Palette,
  Code,
  ShieldCheck,
  Rocket,
  Headphones
} from 'lucide-react';

export const Process: React.FC = () => {
  const steps = [
    {
      num: '01',
      title: 'Discovery & System Specs',
      summary: 'Understand the business problem, user workflows, scalability targets, and technical constraints.',
      icon: Compass,
      points: ['Requirement mapping', 'Architecture evaluation', 'Tech stack recommendation']
    },
    {
      num: '02',
      title: 'Planning & Milestones',
      summary: 'Define architectural blueprints, database schemas, API contracts, and an agile sprint roadmap.',
      icon: FileCode,
      points: ['Data flow diagrams', 'API specifications', 'Transparent milestone delivery']
    },
    {
      num: '03',
      title: 'UI/UX & System Design',
      summary: 'Craft an intuitive, clean interface with fluid interaction states, accessible contrast, and zero clutter.',
      icon: Palette,
      points: ['Component tokens', 'Interactive prototypes', 'Responsive layouts']
    },
    {
      num: '04',
      title: 'Full-Stack Development',
      summary: 'Write modular, type-safe code using modern frameworks, clean separation of concerns, and security best practices.',
      icon: Code,
      points: ['TypeScript typing', 'Clean architecture', 'Continuous code reviews']
    },
    {
      num: '05',
      title: 'Quality & Security Audits',
      summary: 'Rigorous end-to-end testing, boundary checks, performance optimization, and vulnerability scans.',
      icon: ShieldCheck,
      points: ['Performance profiling', 'Automated testing', 'Input validation & hardening']
    },
    {
      num: '06',
      title: 'Production Deployment',
      summary: 'Automate CI/CD pipelines, containerize with Docker, configure domain SSL, and launch on AWS/GCP/Vercel.',
      icon: Rocket,
      points: ['Containerization', 'Zero-downtime rollouts', 'Production observability']
    },
    {
      num: '07',
      title: 'Ongoing Support & Growth',
      summary: 'Proactive maintenance, performance tuning, and feature expansion as your client base expands.',
      icon: Headphones,
      points: ['Monitoring & alerts', 'Feature iterations', 'Fast technical support']
    }
  ];

  return (
    <section id="process" className="py-24 relative border-t border-white/[0.06] bg-[#090a0f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 tracking-wider uppercase mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>Engineering Methodology</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight">
              How I Work
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md font-normal leading-relaxed">
            A structured, transparent engineering process designed to take projects from vague concepts to stable production releases.
          </p>
        </div>

        {/* Process Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="group relative p-6 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.07] hover:border-indigo-500/30 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Step Header */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-mono font-semibold text-zinc-500 group-hover:text-indigo-400 transition-colors">
                      {step.num}
                    </span>
                  </div>

                  {/* Title & Summary */}
                  <h3 className="text-base font-bold font-display text-white mb-2 group-hover:text-indigo-200 transition-colors">
                    {step.title}
                  </h3>

                  <p className="text-xs text-zinc-400 leading-relaxed mb-4">
                    {step.summary}
                  </p>
                </div>

                {/* Sub-points */}
                <div className="pt-3 border-t border-white/[0.05] space-y-1">
                  {step.points.map((pt, pIdx) => (
                    <div key={pIdx} className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-indigo-500/80" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
