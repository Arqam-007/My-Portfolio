import React, { useState } from 'react';
import { Skill } from '../../types/index.ts';

interface SkillsProps {
  skills: Skill[];
}

type SkillCategory = 'All' | 'Frontend' | 'Mobile' | 'Backend' | 'Database' | 'DevOps' | 'Other';

export const Skills: React.FC<SkillsProps> = ({ skills = [] }) => {
  const [activeCategory, setActiveCategory] = useState<SkillCategory>('All');

  const categories: SkillCategory[] = [
    'All',
    'Frontend',
    'Mobile',
    'Backend',
    'Database',
    'DevOps',
    'Other'
  ];

  const safeSkills = Array.isArray(skills) ? skills : [];

  const filteredSkills =
    activeCategory === 'All'
      ? safeSkills
      : safeSkills.filter((s) => s && s.category === activeCategory);

  return (
    <section id="skills" className="py-24 relative border-t border-white/[0.06] bg-[#090a0f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 tracking-wider uppercase mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>Technical Expertise</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-white tracking-tight">
              Technologies & Stack
            </h2>
          </div>
          <p className="text-sm sm:text-base text-zinc-400 max-w-md font-normal leading-relaxed">
            Hands-on production proficiency across modern frontend, mobile engines, high-load backends, and cloud DevOps.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 p-1.5 bg-white/[0.03] border border-white/[0.08] rounded-xl overflow-x-auto max-w-full mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 text-xs font-mono font-medium rounded-lg whitespace-nowrap transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                activeCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/30'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSkills.map((skill) => (
            <div
              key={skill.id}
              className="bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.06] hover:border-white/10 rounded-lg p-4 transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-zinc-200">{skill.name}</span>
                <span className="text-xs font-mono text-zinc-400">{skill.category}</span>
              </div>

              {/* Proficiency bar */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(Math.max(skill.level || 80, 0), 100)}%` }}
                  />
                </div>
                <span className="text-xs font-mono text-zinc-400 tabular-nums w-8 text-right">
                  {skill.level}%
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Architecture Note */}
        <div className="mt-12 p-6 rounded-xl bg-white/[0.02] border border-white/[0.06] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-semibold text-white">System Architecture & Toolchain</div>
            <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
              Every project is built with clean separation of concerns, containerized setups for zero-drift deployments, strict TypeScript types, and comprehensive automated API tests.
            </p>
          </div>
          <a
            href="#contact"
            className="text-xs font-mono font-medium text-indigo-400 hover:text-indigo-300 underline underline-offset-4 whitespace-nowrap"
          >
            Inquire about custom stacks →
          </a>
        </div>
      </div>
    </section>
  );
};
