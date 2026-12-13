import React from 'react';
import {
  Globe,
  Smartphone,
  Server,
  Cloud,
  Cpu,
  Gamepad2,
  Code2,
  Database,
  Terminal,
  Layers,
  Webhook,
  ShieldCheck,
  ArrowUpRight,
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
  Gamepad2,
  Code2,
  Database,
  Terminal,
  Layers,
  Webhook,
  ShieldCheck
};

const DEFAULT_SERVICES = [
  {
    id: 'srv-1',
    title: 'Web Development',
    slug: 'web-development',
    description: 'Modern, high-performance web applications, SaaS dashboards, and commercial digital products built for speed, SEO excellence, and seamless scaling.',
    icon: 'Globe',
    technologies: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Zustand', 'SSR/SSG'],
    displayOrder: 1,
    published: true
  },
  {
    id: 'srv-2',
    title: 'Mobile App Development',
    slug: 'mobile-development',
    description: 'Cross-platform iOS and Android applications with 60fps native performance, offline SQLite synchronization, real-time messaging, and device hardware APIs.',
    icon: 'Smartphone',
    technologies: ['React Native', 'Expo', 'Flutter', 'Dart', 'iOS & Android', 'Firebase'],
    displayOrder: 2,
    published: true
  },
  {
    id: 'srv-3',
    title: 'Backend Development & APIs',
    slug: 'backend-apis',
    description: 'Scalable REST and GraphQL APIs, event-driven microservices, relational and NoSQL databases, transactional workflows, and secure payment processing.',
    icon: 'Server',
    technologies: ['Node.js', 'Express', 'NestJS', 'FastAPI', 'PostgreSQL', 'MongoDB', 'Redis'],
    displayOrder: 3,
    published: true
  },
  {
    id: 'srv-4',
    title: 'DevOps & Cloud',
    slug: 'devops-cloud',
    description: 'Zero-drift Docker containerization, Kubernetes cluster orchestration, automated CI/CD pipelines, and multi-region AWS/GCP infrastructure.',
    icon: 'Cloud',
    technologies: ['Docker', 'Kubernetes', 'AWS', 'GitHub Actions', 'Terraform', 'Nginx'],
    displayOrder: 4,
    published: true
  },
  {
    id: 'srv-5',
    title: 'AI Integration & Automation',
    slug: 'ai-integration',
    description: 'Production LLM orchestration, custom AI copilots, computer vision, vector database semantic search, and autonomous business process automation.',
    icon: 'Cpu',
    technologies: ['Gemini API', 'OpenAI API', 'LangChain', 'Vector DBs', 'Python', 'FastAPI'],
    displayOrder: 5,
    published: true
  },
  {
    id: 'srv-6',
    title: 'Unity Game Development',
    slug: 'unity-game-development',
    description: 'Real-time 3D interactive applications, game mechanics, physics simulations, cross-platform mobile/PC deployments, and custom gameplay architecture in C#.',
    icon: 'Gamepad2',
    technologies: ['Unity', 'C#', '3D Physics', 'Gameplay Systems', 'Multiplayer', 'WebGL'],
    displayOrder: 6,
    published: true
  }
];

export const Services: React.FC<ServicesProps> = ({ services = [] }) => {
  const publishedServices = Array.isArray(services)
    ? services
        .filter(
          (s) =>
            s &&
            s.published !== false &&
            !s.title.toLowerCase().includes('amazon')
        )
        .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99))
    : [];

  const displayServices = publishedServices.length > 0 ? publishedServices : DEFAULT_SERVICES;

  return (
    <section id="services" className="py-24 relative border-t border-[var(--border-line)] bg-[var(--bg-secondary)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent-primary)] uppercase tracking-widest mb-3 font-semibold">
              <span>Services</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-[var(--text-primary)] tracking-tight text-balance">
              Software Engineering Services
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-md font-normal leading-relaxed">
            Full-cycle technical execution across web, mobile, backend APIs, DevOps infrastructure, AI systems, and game development.
          </p>
        </div>

        {/* Services Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayServices.map((service, index) => {
            const IconComponent = iconMap[service.icon] || Globe;
            const techs = Array.isArray(service.technologies) ? service.technologies : [];
            const indexNumber = String(index + 1).padStart(2, '0');

            return (
              <div
                key={service.id || service.slug}
                className="editorial-card group p-8 rounded-2xl hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar: Icon + Index */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-11 h-11 rounded-xl bg-[var(--bg-ink)] text-[#F3F0E8] flex items-center justify-center group-hover:bg-[var(--accent-lime)] group-hover:text-[var(--bg-ink)] transition-colors duration-200 shadow-xs">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono tabular-nums text-[var(--text-muted)] group-hover:text-[var(--accent-primary)] transition-colors">
                      {indexNumber}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-xl font-bold font-display text-[var(--text-primary)] mb-3 group-hover:text-[var(--accent-primary)] transition-colors">
                    {service.title}
                  </h3>

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-6 font-normal">
                    {service.description}
                  </p>
                </div>

                {/* Footer: Tech Stack + CTA */}
                <div className="pt-4 border-t border-[var(--border-subtle)]">
                  <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider mb-2">
                    Core Tooling
                  </div>
                  <div className="text-xs font-mono text-[var(--text-secondary)] leading-relaxed">
                    {techs.join(' · ')}
                  </div>

                  <a
                    href="#contact"
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[var(--accent-primary)] group-hover:text-[var(--text-primary)] transition-colors"
                  >
                    <span>Request technical consultation</span>
                    <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
