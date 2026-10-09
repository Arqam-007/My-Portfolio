import React, { useRef, useState } from 'react';
import {
  Globe,
  Smartphone,
  Server,
  Cloud,
  Cpu,
  Code2,
  ArrowRight,
  Users,
  LucideIcon
} from 'lucide-react';
import { Service } from '../../types/index.ts';

interface ServicesProps {
  services: Service[];
}

const iconMap: Record<string, LucideIcon> = {
  Globe,
  Smartphone,
  Server,
  Cloud,
  Cpu,
  Code2
};

// Interactive 3D Tilt Card Component
const ServiceCard3D: React.FC<{ service: Service; index: number }> = ({ service, index }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [isHovered, setIsHovered] = useState(false);

  const IconComponent = iconMap[service.icon] || Code2;
  const techs = Array.isArray(service.technologies) ? service.technologies : [];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const tiltX = ((y - centerY) / centerY) * -8;
    const tiltY = ((x - centerX) / centerX) * 8;
    setTilt({ x: tiltX, y: tiltY });
    setMousePos({ x: (x / rect.width) * 100, y: (y / rect.height) * 100 });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ x: 0, y: 0 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      className="relative perspective-1000 group h-full"
    >
      <div
        className="relative h-full bg-[#0d1017]/90 border border-white/[0.08] hover:border-indigo-500/40 rounded-2xl p-7 flex flex-col justify-between transition-transform duration-200 ease-out will-change-transform shadow-xl overflow-hidden"
        style={{
          transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) translateZ(${
            isHovered ? 12 : 0
          }px)`
        }}
      >
        {/* Dynamic moving border highlight gradient */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
          style={{
            background: `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, rgba(99, 102, 241, 0.15), transparent 60%)`
          }}
        />

        <div>
          {/* Top Header with 3D Icon & Number */}
          <div className="flex items-center justify-between mb-6">
            <div
              className="w-13 h-13 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white shadow-lg"
              style={{
                transform: `translateZ(${isHovered ? 24 : 0}px)`
              }}
            >
              <IconComponent className="w-6 h-6" />
            </div>
            <span className="text-xs font-mono text-zinc-600 group-hover:text-indigo-400 transition-colors">
              0{index + 1}
            </span>
          </div>

          {/* Title & Description */}
          <h3
            className="text-xl font-bold font-display text-white mb-3 group-hover:text-indigo-200 transition-colors"
            style={{
              transform: `translateZ(${isHovered ? 14 : 0}px)`
            }}
          >
            {service.title}
          </h3>

          <p className="text-sm text-zinc-400 leading-relaxed mb-6 font-normal">
            {service.description}
          </p>
        </div>

        {/* Technologies List */}
        <div className="pt-4 border-t border-white/[0.06]">
          <div className="text-[11px] font-mono text-zinc-400 mb-2">Core Technologies</div>
          <div className="text-xs font-mono text-zinc-300 leading-relaxed">
            {techs.length > 0 ? techs.join(' · ') : 'Full-Stack Architecture'}
          </div>

          <a
            href="#contact"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 group-hover:text-indigo-300 mt-4 transition-colors"
          >
            <span>Request Technical Specs</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>
      </div>
    </div>
  );
};

export const Services: React.FC<ServicesProps> = ({ services = [] }) => {
  const safeServices = Array.isArray(services) ? services : [];

  return (
    <section id="services" className="py-24 relative border-t border-white/[0.06] bg-[#08090d]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 tracking-wider uppercase mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>Full-Stack Capabilities</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight">
              Services & Engineering Solutions
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md font-normal leading-relaxed">
            From initial system architecture to continuous production deployment, engineering high-reliability software.
          </p>
        </div>

        {/* 3D Perspective Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {safeServices.map((service, index) => (
            <ServiceCard3D key={service.id || index} service={service} index={index} />
          ))}
        </div>

        {/* Subtle Professional Team Collaboration Callout */}
        <div className="mt-12 p-5 rounded-2xl bg-white/[0.02] border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <p className="text-xs text-zinc-300">
              <span className="font-semibold text-white">Flexible Team Collaboration:</span> All solutions can be executed independently by Arqam or supported by a skilled professional development team (UI/UX designers, mobile specialists, QA) when projects require multi-disciplinary capacity.
            </p>
          </div>
          <a
            href="#contact"
            className="text-xs font-mono text-indigo-400 hover:text-indigo-300 transition-colors whitespace-nowrap shrink-0"
          >
            Inquire about team scope →
          </a>
        </div>
      </div>
    </section>
  );
};
