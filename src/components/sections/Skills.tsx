import React from 'react';
import {
  CheckSquare,
  FileText,
  Bug,
  Send
} from 'lucide-react';
import { Skill } from '../../types/index.ts';

interface SkillsProps {
  skills: Skill[];
}

const DEFAULT_SKILLS: Skill[] = [
  { id: 'sk-1', name: 'Manual Testing', category: 'Core Testing', level: 0, displayOrder: 1 },
  { id: 'sk-2', name: 'Functional Testing', category: 'Core Testing', level: 0, displayOrder: 2 },
  { id: 'sk-3', name: 'Smoke Testing', category: 'Core Testing', level: 0, displayOrder: 3 },
  { id: 'sk-4', name: 'Regression Testing', category: 'Core Testing', level: 0, displayOrder: 4 },
  { id: 'sk-5', name: 'Exploratory Testing', category: 'Core Testing', level: 0, displayOrder: 5 },
  { id: 'sk-6', name: 'Test Scenario Writing', category: 'Test Design & Coverage', level: 0, displayOrder: 6 },
  { id: 'sk-7', name: 'Test Case Design', category: 'Test Design & Coverage', level: 0, displayOrder: 7 },
  { id: 'sk-8', name: 'Positive & Negative Testing', category: 'Test Design & Coverage', level: 0, displayOrder: 8 },
  { id: 'sk-9', name: 'Boundary Value Testing', category: 'Test Design & Coverage', level: 0, displayOrder: 9 },
  { id: 'sk-10', name: 'UI & Usability Testing', category: 'Quality & Reporting', level: 0, displayOrder: 10 },
  { id: 'sk-11', name: 'Cross-Browser Testing', category: 'Quality & Reporting', level: 0, displayOrder: 11 },
  { id: 'sk-12', name: 'Bug Reporting', category: 'Quality & Reporting', level: 0, displayOrder: 12 },
  { id: 'sk-13', name: 'Issue Tracking', category: 'Quality & Reporting', level: 0, displayOrder: 13 },
  { id: 'sk-14', name: 'Basic API Testing', category: 'API & Documentation', level: 0, displayOrder: 14 },
  { id: 'sk-15', name: 'Test Documentation', category: 'API & Documentation', level: 0, displayOrder: 15 }
];

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  'Core Testing': CheckSquare,
  'Test Design & Coverage': FileText,
  'Quality & Reporting': Bug,
  'API & Documentation': Send
};

export const Skills: React.FC<SkillsProps> = ({ skills = [] }) => {
  const activeSkills =
    Array.isArray(skills) && skills.length > 0
      ? [...skills].sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99))
      : DEFAULT_SKILLS;

  const grouped = activeSkills.reduce<Record<string, Skill[]>>((acc, skill) => {
    const cat = skill.category || 'Core Testing';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  const groupEntries = Object.entries(grouped);

  return (
    <section
      id="skills"
      className="py-24 relative border-t border-[var(--border-line)] bg-[var(--bg-main)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="text-xs font-mono text-[var(--accent-primary)] uppercase tracking-widest mb-3 font-semibold">
              Skills
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-[var(--text-primary)] tracking-tight text-balance">
              Core QA Testing Skills
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-md font-normal leading-relaxed">
            Practical QA testing fundamentals, structured scenario design, usability checks, and clear issue documentation.
          </p>
        </div>

        {/* Categorized Skills Grid — zero percentages or progress bars */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {groupEntries.map(([category, items]) => {
            const IconComponent = categoryIcons[category] || CheckSquare;
            return (
              <div
                key={category}
                className="editorial-card p-6 rounded-2xl flex flex-col justify-start"
              >
                <div className="flex items-center gap-3 pb-4 mb-4 border-b border-[var(--border-subtle)]">
                  <div className="w-9 h-9 rounded-lg bg-[var(--bg-ink)] text-[var(--accent-lime)] flex items-center justify-center shrink-0">
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold font-display text-[var(--text-primary)] leading-snug">
                    {category}
                  </h3>
                </div>

                <ul className="space-y-2.5">
                  {items.map((skill) => (
                    <li
                      key={skill.id || skill.name}
                      className="flex items-center gap-2.5 text-sm text-[var(--text-secondary)]"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-primary)] shrink-0" />
                      <span className="font-medium text-[var(--text-primary)]/90">
                        {skill.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
