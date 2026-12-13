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

  // Close on Escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!project) return null;

  const currentHeroImage = selectedImage || project.mainImage || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80';
  const techs = Array.isArray(project.technologies) ? project.technologies : [];
  const gallery = Array.isArray(project.gallery) ? project.gallery : [];
  const features = Array.isArray(project.features) ? project.features : [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#14150F]/75 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative bg-[var(--bg-surface)] border border-[var(--border-line)] rounded-2xl max-w-4xl w-full my-auto overflow-hidden shadow-2xl max-h-[92vh] flex flex-col">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-main)] sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono font-semibold text-[var(--accent-primary)] uppercase tracking-wider">
              {project.category || 'Engineering'} Case Study
            </span>
            <span className="text-[var(--text-muted)]">·</span>
            <span className="text-xs font-mono text-[var(--text-secondary)]">{project.clientType || 'Client Project'}</span>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[#14150F]/8 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-8">
          {/* Header Title & Actions */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold font-display text-[var(--text-primary)]">
                {project.title}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-xl">
                {project.description}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-lime inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold"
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--bg-ink)] hover:bg-[#23251B] text-[#F3F0E8] text-xs font-semibold transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                  <span>Code</span>
                </a>
              )}
            </div>
          </div>

          {/* Device Presentation */}
          <div className="rounded-xl p-4 sm:p-6 bg-[var(--bg-secondary)] border border-[var(--border-subtle)] flex items-center justify-center overflow-hidden">
            <ProjectDevice
              type={project.deviceType || (project.category === 'Mobile' ? 'mobile' : 'laptop')}
              image={currentHeroImage}
              title={project.title}
              className="w-full max-w-[620px]"
            />
          </div>

          {/* Gallery Thumbnails if available */}
          {gallery.length > 1 && (
            <div>
              <div className="text-xs font-mono text-[var(--text-muted)] mb-2 uppercase tracking-wider">Project Screenshots</div>
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {gallery.map((imgUrl, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`relative w-24 h-16 rounded-lg overflow-hidden border shrink-0 transition-all cursor-pointer ${
                      currentHeroImage === imgUrl
                        ? 'border-[var(--accent-primary)] ring-2 ring-[var(--accent-lime)] scale-105'
                        : 'border-[var(--border-line)] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt={`Thumbnail ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Technologies Stack */}
          <div className="p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)]">
            <div className="text-xs font-mono text-[var(--text-muted)] mb-1 uppercase tracking-wider">Technologies & Tooling</div>
            <div className="text-xs font-mono font-medium text-[var(--accent-primary)]">
              {techs.length > 0 ? techs.join(' · ') : 'Full-Stack Architecture'}
            </div>
          </div>

          {/* Problem & Solution Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Challenge */}
            <div className="p-5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2">
              <div className="flex items-center gap-2 text-[#9A5B00] text-xs font-bold font-display uppercase tracking-wider">
                <AlertCircle className="w-4 h-4" />
                <span>The Challenge</span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {project.challenge ||
                  'Designing a resilient system capable of scaling efficiently while maintaining low latency and frictionless user experience under high concurrency.'}
              </p>
            </div>

            {/* Solution */}
            <div className="p-5 rounded-xl bg-[var(--bg-main)] border border-[var(--border-subtle)] space-y-2">
              <div className="flex items-center gap-2 text-[var(--accent-primary)] text-xs font-bold font-display uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>Engineering Solution</span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {project.solution ||
                  'Architected an end-to-end modular solution with optimized database queries, asynchronous job processing, and intuitive UI interactions.'}
              </p>
            </div>
          </div>

          {/* Key Features List */}
          {features.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-base font-bold font-display text-[var(--text-primary)]">
                Key Architecture & Features
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {features.map((feat, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 p-3 rounded-lg bg-[var(--bg-main)] border border-[var(--border-subtle)]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                    <span className="text-xs sm:text-sm text-[var(--text-secondary)]">{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Results / Outcome */}
          {project.results && (
            <div className="p-5 rounded-xl bg-[var(--accent-lime)]/20 border border-[var(--accent-primary)]/25 space-y-2">
              <div className="flex items-center gap-2 text-[var(--accent-primary)] text-xs font-bold font-display uppercase tracking-wider">
                <TrendingUp className="w-4 h-4" />
                <span>Production Results & Business Impact</span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--text-primary)] leading-relaxed">
                {project.results}
              </p>
            </div>
          )}

          {/* Bottom Call to Action */}
          <div className="pt-6 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-[var(--text-primary)]">Need a similar system?</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Let's discuss requirements, technical architecture, and milestones.
              </div>
            </div>

            <button
              onClick={() => {
                onClose();
                onContactClick();
              }}
              className="btn-lime w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold cursor-pointer"
            >
              <span>Discuss Similar Project</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
