import React from 'react';
import { Star, Quote, ExternalLink, Globe, CheckCircle2, Award } from 'lucide-react';
import { Testimonial, SiteSettings } from '../../types/index.ts';

interface ClientTrustProps {
  testimonials: Testimonial[];
  settings: SiteSettings | null;
}

export const ClientTrust: React.FC<ClientTrustProps> = ({ testimonials, settings }) => {
  const completedProjects = settings?.completedProjects ?? 120;
  const satisfiedClients = settings?.satisfiedClients ?? 85;
  const countriesServed = settings?.countriesServed ?? 18;
  const fiverrUrl = settings?.fiverrUrl || 'https://www.fiverr.com';

  return (
    <section id="testimonials" className="py-24 relative border-t border-white/[0.06] bg-[#08090d]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 tracking-wider uppercase mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>Client Endorsements</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight">
              Client Trust & Feedback
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md font-normal leading-relaxed">
            Direct feedback from entrepreneurs, product leads, and international businesses built on transparent delivery.
          </p>
        </div>

        {/* Dynamic Testimonials Grid or Placeholder State */}
        {testimonials.length === 0 ? (
          <div className="p-12 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-center max-w-xl mx-auto">
            <Quote className="w-10 h-10 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">
              Client Reviews Managed Live
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
              Verified client testimonials will appear here as they are published via the admin console. Check my live Fiverr profile for verified platform reviews.
            </p>
            <a
              href={fiverrUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-green-600/90 hover:bg-green-500 text-white text-xs font-semibold"
            >
              <span>View Fiverr Reviews</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className="p-7 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.07] hover:border-indigo-500/30 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  {/* Rating Stars & Platform */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-1 text-amber-400">
                      {[...Array(t.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <span className="text-[11px] font-mono text-zinc-400 bg-white/[0.04] px-2 py-0.5 rounded border border-white/5">
                      {t.platform}
                    </span>
                  </div>

                  {/* Testimonial Quote */}
                  <p className="text-sm text-zinc-300 leading-relaxed mb-6 font-normal">
                    "{t.testimonial}"
                  </p>
                </div>

                {/* Author Info */}
                <div className="flex items-center gap-3 pt-4 border-t border-white/[0.06]">
                  {t.avatar ? (
                    <img
                      src={t.avatar}
                      alt={t.clientName}
                      className="w-10 h-10 rounded-full object-cover border border-white/10"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-indigo-600/20 text-indigo-300 flex items-center justify-center font-bold text-sm">
                      {t.clientName.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div className="text-sm font-semibold text-white">{t.clientName}</div>
                    <div className="text-xs text-zinc-400 font-mono">
                      {t.position} {t.company && `· ${t.company}`}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Global Delivery Metrics Banner */}
        <div className="p-8 rounded-2xl bg-gradient-to-r from-indigo-950/30 via-zinc-900/40 to-cyan-950/30 border border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-bold font-display text-white tabular-nums">
              {completedProjects}+
            </div>
            <div className="text-xs text-zinc-400">Delivered Projects</div>
          </div>

          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-bold font-display text-white tabular-nums">
              {satisfiedClients}+
            </div>
            <div className="text-xs text-zinc-400">International Clients</div>
          </div>

          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-bold font-display text-white tabular-nums">
              {countriesServed}+
            </div>
            <div className="text-xs text-zinc-400">Countries Served</div>
          </div>

          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-bold font-display text-emerald-400 tabular-nums">
              100%
            </div>
            <div className="text-xs text-zinc-400">On-Time Milestones</div>
          </div>
        </div>
      </div>
    </section>
  );
};
