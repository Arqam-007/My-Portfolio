import React from 'react';
import { Tool } from '../../types/index.ts';
import { ToolIcon } from '../icons/ToolIcon.tsx';

interface ToolsProps {
  tools?: Tool[];
}

const DEFAULT_TOOLS: Tool[] = [
  { id: 'tool-1', name: 'Jira', role: 'Issue tracking & bug reporting', icon: 'Jira', displayOrder: 1 },
  { id: 'tool-2', name: 'Trello', role: 'Kanban boards & task tracking', icon: 'Trello', displayOrder: 2 },
  { id: 'tool-3', name: 'Postman', role: 'Basic API request checks', icon: 'Postman', displayOrder: 3 },
  { id: 'tool-4', name: 'Google Sheets', role: 'Test cases & scenario tracking', icon: 'GoogleSheets', displayOrder: 4 },
  { id: 'tool-5', name: 'Microsoft Excel', role: 'Structured test sheets & matrices', icon: 'Excel', displayOrder: 5 },
  { id: 'tool-6', name: 'Chrome DevTools', role: 'Console, network & layout inspection', icon: 'ChromeDevTools', displayOrder: 6 },
  { id: 'tool-7', name: 'Google Docs', role: 'Test notes & collaborative docs', icon: 'GoogleDocs', displayOrder: 7 },
  { id: 'tool-8', name: 'Microsoft Word', role: 'Formal test reports & summaries', icon: 'Word', displayOrder: 8 }
];

export const Tools: React.FC<ToolsProps> = ({ tools = [] }) => {
  const displayTools =
    Array.isArray(tools) && tools.length > 0
      ? [...tools].sort((a, b) => (a.displayOrder ?? 99) - (b.displayOrder ?? 99))
      : DEFAULT_TOOLS;

  return (
    <section
      id="tools"
      className="py-24 relative border-t border-[var(--border-line)] bg-[var(--bg-secondary)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="text-xs font-mono text-[var(--accent-primary)] uppercase tracking-widest mb-3 font-semibold">
              Tools &amp; Technologies
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-display text-[var(--text-primary)] tracking-tight text-balance">
              Tools I Use for QA Testing
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-md font-normal leading-relaxed">
            Everyday tools for organizing test cases, inspecting web applications, performing basic API checks, and reporting issues clearly.
          </p>
        </div>

        {/* Responsive Tools Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {displayTools.map((tool) => (
            <div
              key={tool.id || tool.name}
              className="editorial-card group p-5 rounded-2xl hover:-translate-y-0.5 flex items-center gap-4"
            >
              <div className="w-11 h-11 rounded-xl bg-[var(--bg-ink)] text-[#F3F0E8] group-hover:bg-[var(--accent-lime)] group-hover:text-[var(--bg-ink)] flex items-center justify-center shrink-0 transition-colors duration-200">
                <ToolIcon icon={tool.icon} className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold font-display text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                  {tool.name}
                </h3>
                <p className="text-xs text-[var(--text-muted)] leading-snug mt-0.5">
                  {tool.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
