import React from 'react';
import { ArrowUpRight, ExternalLink, Sparkles, MessageSquare } from 'lucide-react';
import { SiteSettings } from '../../types/index.ts';

interface FiverrCTAProps {
  settings: SiteSettings | null;
}

export const FiverrCTA: React.FC<FiverrCTAProps> = ({ settings }) => {
  const fiverrUrl = settings?.fiverrUrl || 'https://www.fiverr.com';

  return (
    <section className="py-20 relative border-t border-white/[0.06] bg-[#090a0f] overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 mb-6 text-xs font-mono text-indigo-300">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Direct Freelance Collaboration</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-extrabold font-display text-white tracking-tight mb-4">
          Have a Project in Mind?
        </h2>

        <p className="text-base sm:text-lg text-zinc-300 max-w-xl mx-auto mb-10 leading-relaxed">
          Let's turn your idea into a reliable, scalable digital product. Whether you need a full web platform, a mobile app, or dedicated cloud infrastructure.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="#contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>Start a Project</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>

          <a
            href={fiverrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-lg bg-[#1dbf73]/15 hover:bg-[#1dbf73]/25 text-[#1dbf73] font-semibold text-sm border border-[#1dbf73]/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>View Fiverr Profile</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
