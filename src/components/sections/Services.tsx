import React from 'react';
import {
  CheckSquare,
  ClipboardCheck,
  RefreshCw,
  Compass,
  FileText,
  Layout,
  Bug,
  Send,
  ShieldCheck,
  Search,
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
  ArrowUpRight,
  LucideIcon
} from 'lucide-react';
import { Service } from '../../types/index.ts';

interface ServicesProps {
  services: Service[];
}

const iconMap: Record<string, LucideIcon> = {
  CheckSquare,
  ClipboardCheck,
  RefreshCw,
  Compass,
  FileText,
  Layout,
  Bug,
  Send,
  ShieldCheck,
  Search,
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
  Webhook
};

const DEFAULT_SERVICES: Service[] = [
  {
    id: 'srv-1',
    title: 'Manual Testing',
    slug: 'manual-testing',
    description: 'Testing applications manually to identify functional and usability issues.',
    icon: 'CheckSquare',
    technologies: ['End-to-End Checks', 'User Flows', 'Defect Detection'],
    displayOrder: 1,
    published: true
  },
  {
    id: 'srv-2',
    title: 'Functional Testing',
    slug: 'functional-testing',
    description: 'Verifying that application features work according to requirements.',
    icon: 'ClipboardCheck',
    technologies: ['Requirements Verification', 'Input Validation', 'Edge Cases'],
    displayOrder: 2,
    published: true
  },
  {
    id: 'srv-3',
    title: 'Smoke & Regression Testing',
    slug: 'smoke-regression-testing',
    description: 'Checking essential functionality and ensuring existing features continue working after changes.',
    icon: 'RefreshCw',
    technologies: ['Smoke Checklists', 'Regression Suites', 'Release Sanity Checks'],
    displayOrder: 3,
    published: true
  },
  {
    id: 'srv-4',
    title: 'Exploratory Testing',
    slug: 'exploratory-testing',
    description: 'Exploring applications to discover unexpected issues and potential weaknesses.',
    icon: 'Compass',
    technologies: ['Ad-hoc Exploration', 'Session Notes', 'Unexpected Behavior'],
    displayOrder: 4,
    published: true
  },
  {
    id: 'srv-5',
    title: 'Test Case Design',
    slug: 'test-case-design',
    description: 'Preparing structured test scenarios and test cases.',
    icon: 'FileText',
    technologies: ['Test Scenarios', 'Positive & Negative Cases', 'Boundary Values'],
    displayOrder: 5,
    published: true
  },
  {
    id: 'srv-6',
    title: 'UI & Usability Testing',
    slug: 'ui-usability-testing',
    description: 'Checking interfaces, navigation, forms, responsiveness, and user experience.',
    icon: 'Layout',
    technologies: ['Responsive Checks', 'Cross-Browser UI', 'Form Usability'],
    displayOrder: 6,
    published: true
  },
  {
    id: 'srv-7',
    title: 'Bug Reporting',
    slug: 'bug-reporting',
    description: 'Documenting issues with clear reproduction steps, expected results, actual results, and severity.',
    icon: 'Bug',
    technologies: ['Jira', 'Trello', 'Reproduction Steps', 'Severity Notes'],
    displayOrder: 7,
    published: true
  },
  {
    id: 'srv-8',
    title: 'Basic API Testing',
    slug: 'basic-api-testing',
    description: 'Performing basic API checks using Postman.',
    icon: 'Send',
    technologies: ['Postman', 'Status Codes', 'Response Verification'],
    displayOrder: 8,
    published: true
  }
];

export const Services: React.FC<ServicesProps> = ({ services = [] }) => {
  const publishedServices = Array.isArray(services)
    ? services
        .filter((s) => s && s.published !== false)
        .sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99))
    : [];

  const displayServices = publishedServices.length > 0 ? publishedServices : DEFAULT_SERVICES;

  return (
    <section
      id="services"
      className="py-24 relative border-t border-[var(--border-line)] bg-[var(--bg-main)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent-primary)] uppercase tracking-widest mb-3 font-semibold">
              <span>Services</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-[var(--text-primary)] tracking-tight text-balance">
              QA Testing Services
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-md font-normal leading-relaxed">
            Careful, structured testing focused on uncovering functional defects, improving usability, and keeping documentation clear.
          </p>
        </div>

        {/* Services Cards Grid (balanced 4x2 layout on desktop for 8 QA services) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {displayServices.map((service) => {
            const IconComponent = iconMap[service.icon] || CheckSquare;
            const techs = Array.isArray(service.technologies) ? service.technologies : [];

            return (
              <div
                key={service.id || service.slug}
                className="editorial-card group p-6 rounded-2xl hover:-translate-y-1 flex flex-col justify-between"
              >
                <div>
                  {/* Icon */}
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-[var(--bg-ink)] text-[#F3F0E8] flex items-center justify-center group-hover:bg-[var(--accent-lime)] group-hover:text-[var(--bg-ink)] transition-colors duration-200 shadow-xs">
                      <IconComponent className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="text-lg font-bold font-display text-[var(--text-primary)] mb-2.5 group-hover:text-[var(--accent-primary)] transition-colors leading-snug">
                    {service.title}
                  </h3>

                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-5 font-normal">
                    {service.description}
                  </p>
                </div>

                {/* Footer: Focus Notes + CTA */}
                <div className="pt-4 border-t border-[var(--border-subtle)]">
                  {techs.length > 0 && (
                    <div className="text-xs font-mono text-[var(--text-muted)] leading-relaxed">
                      {techs.join(' · ')}
                    </div>
                  )}

                  <a
                    href="#contact"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[var(--accent-primary)] group-hover:text-[var(--text-primary)] transition-colors"
                  >
                    <span>Discuss testing needs</span>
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
