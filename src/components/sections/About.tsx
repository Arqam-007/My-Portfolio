import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AboutData } from '../../types/index.ts';

interface AboutProps {
  about: AboutData | null;
}

export const About: React.FC<AboutProps> = ({ about }) => {
  const intro =
    about?.intro ||
    'Hello, I’m Muhammad Umar, a motivated QA Tester focused on helping teams deliver reliable, clear, and user-friendly software.';

  const bioText =
    about?.bio ||
    'I enjoy testing web applications carefully from an end-user perspective—checking how features behave under everyday workflows as well as unexpected inputs. By combining positive, negative, and boundary value thinking with organized documentation, I aim to spot defects early and communicate findings clearly so they are straightforward to reproduce and resolve.\n\nMy practice centers on functional, smoke, regression, and exploratory testing, along with structured test scenario writing, test case design, UI and usability checks, and basic API verification with Postman. I value clear communication, continuous learning, and take a careful, structured approach to software quality assurance.';

  const paragraphs = bioText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const highlights =
    about?.highlights && about.highlights.length > 0
      ? about.highlights
      : [
          'User-first software testing across core workflows, forms, navigation, and edge cases',
          'Structured test scenarios and test cases covering positive, negative, and boundary inputs',
          'Clear bug reports with reproduction steps, expected vs. actual results, and severity notes',
          'Organized documentation and collaboration using Jira, Trello, Google Sheets, and Postman'
        ];

  return (
    <section
      id="about"
      className="py-24 relative border-t border-[var(--border-line)] bg-[var(--bg-secondary)]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Heading & Intro */}
          <div className="lg:col-span-5 space-y-5">
            <div className="text-xs font-mono text-[var(--accent-primary)] uppercase tracking-widest font-semibold">
              About Me
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold font-display text-[var(--text-primary)] tracking-tight leading-[1.12] text-balance">
              A Careful, User-First Approach to{' '}
              <span className="editorial-mark">Quality.</span>
            </h2>
            <p className="text-base sm:text-lg text-[var(--text-primary)]/90 font-medium leading-relaxed">
              {intro}
            </p>
          </div>

          {/* Right Column: Narrative & Highlights */}
          <div className="lg:col-span-7 space-y-8">
            <div className="editorial-card p-7 sm:p-9 rounded-2xl space-y-4">
              {paragraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed font-normal"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {highlights.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-4 rounded-xl bg-[var(--bg-main)] border border-[var(--border-line)]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[var(--accent-primary)] mt-0.5 shrink-0" />
                  <span className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
