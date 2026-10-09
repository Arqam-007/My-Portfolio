import React, { useState } from 'react';
import {
  X,
  ExternalLink,
  Github,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Project } from '../../types/index.ts';
import { ProjectDevice } from '../devices/ProjectDevice.tsx';

interface CaseStudyModalProps {
  project: Project | null;
  onClose: () => void;
  onContactClick: () => void;
}

export const CaseStudyModal: React.FC<CaseStudyModalProps> = ({
  project,
  onClose,
  onContactClick
}) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  if (!project) return null;

  const currentHeroImage = selectedImage || project.mainImage || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80';
  const techs = Array.isArray(project.technologies) ? project.technologies : [];
  const gallery = Array.isArray(project.gallery) ? project.gallery : [];
  const features = Array.isArray(project.features) ? project.features : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in"
    >
      <div className="relative bg-[#0d1017] border border-white/10 rounded-2xl max-w-4xl w-full my-auto overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#090b10] sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono text-indigo-400 uppercase tracking-wider">
              {project.category || 'Engineering'} Case Study
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-xs font-mono text-zinc-400">{project.clientType || 'Client Project'}</span>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-8">
          {/* Header Title & Actions */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-white">
                {project.title}
              </h2>
              <p className="text-sm text-zinc-400 mt-1 max-w-xl">
                {project.description}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/30 transition-colors"
                >
                  <span>Live Demo</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200 text-xs font-semibold border border-white/10 transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>Code</span>
                </a>
              )}
            </div>
          </div>

          {/* 3D Device Presentation */}
          <div className="rounded-2xl p-4 sm:p-6 bg-[#090b10] border border-white/10 flex items-center justify-center overflow-hidden">
            <ProjectDevice
              type={project.deviceType || (project.category === 'Mobile' ? 'mobile' : project.category === 'SaaS' ? 'desktop' : 'laptop')}
              image={currentHeroImage}
              title={project.title}
              className="w-full max-w-[620px]"
            />
          </div>

          {/* Gallery Thumbnails if available */}
          {gallery.length > 1 && (
            <div>
              <div className="text-xs font-mono text-zinc-400 mb-2">Project Screenshots</div>
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {gallery.map((imgUrl, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`relative w-24 h-16 rounded-lg overflow-hidden border shrink-0 transition-all ${
                      currentHeroImage === imgUrl
                        ? 'border-indigo-500 ring-2 ring-indigo-500/30 scale-105'
                        : 'border-white/10 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Technologies Stack */}
          <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="text-xs font-mono text-zinc-400 mb-1">Technologies & Tooling</div>
            <div className="text-sm font-mono text-indigo-300">
              {techs.length > 0 ? techs.join(' · ') : 'Full-Stack'}
            </div>
          </div>

          {/* Problem & Solution Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Challenge */}
            <div className="p-5 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
              <div className="flex items-center gap-2 text-amber-400 text-sm font-semibold">
                <AlertCircle className="w-4 h-4" />
                <span>The Challenge</span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {project.challenge ||
                  'Designing a resilient system capable of scaling efficiently while maintaining low latency and frictionless user experience under high concurrency.'}
              </p>
            </div>

            {/* Solution */}
            <div className="p-5 rounded-xl bg-white/[0.02] border border-white/5 space-y-2">
              <div className="flex items-center gap-2 text-indigo-400 text-sm font-semibold">
                <Sparkles className="w-4 h-4" />
                <span>Engineering Solution</span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {project.solution ||
                  'Architected an end-to-end modular solution with optimized database queries, asynchronous job processing, and intuitive UI interactions.'}
              </p>
            </div>
          </div>

          {/* Key Features List */}
          {features.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-base font-bold font-display text-white">
                Key Architecture & Features
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {features.map((feat, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 p-3 rounded-lg bg-white/[0.015] border border-white/[0.04]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <span className="text-xs sm:text-sm text-zinc-300">{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Results / Outcome */}
          {project.results && (
            <div className="p-5 rounded-xl bg-indigo-950/20 border border-indigo-500/20 space-y-2">
              <div className="flex items-center gap-2 text-indigo-300 text-sm font-semibold">
                <TrendingUp className="w-4 h-4" />
                <span>Production Results & Business Impact</span>
              </div>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {project.results}
              </p>
            </div>
          )}

          {/* Bottom Call to Action */}
          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-white">Need a similar solution?</div>
              <div className="text-xs text-zinc-400">
                Let's discuss requirements, architecture, and timeline for your product.
              </div>
            </div>

            <button
              onClick={() => {
                onClose();
                onContactClick();
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
            >
              <span>Start Similar Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
