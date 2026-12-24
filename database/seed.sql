-- ============================================================================
-- Muhammad Umar — QA Tester | Software Quality Assurance
-- Public Portfolio Content Seed (MySQL / MariaDB)
-- Run database/schema.sql FIRST, then import this file in phpMyAdmin if you
-- prefer importing via Hostinger's web interface instead of `npm run db:migrate`.
--
-- Note: Admin user credentials are intentionally excluded from this SQL file.
-- Set ADMIN_DEFAULT_EMAIL + ADMIN_DEFAULT_PASSWORD in Hostinger environment
-- variables (or use the one-time setup screen at /#admin on first visit).
-- ============================================================================

SET NAMES utf8mb4;

INSERT INTO site_settings (
  id, name, title, role_label, hero_headline, hero_subtitle,
  email, phone, location, fiverr_url, linkedin_url, github_url,
  completed_projects, satisfied_clients, years_experience, countries_served,
  seo_title, seo_description, availability_status, portrait_url,
  hero_3d_enabled, constellation_enabled, architecture_viz_enabled, ai_viz_enabled,
  particle_density, site_url, google_search_console, default_og_image
) VALUES (
  1,
  'Muhammad Umar',
  'QA Tester | Software Quality Assurance',
  'QA TESTER',
  'Ensuring Software Quality Through Careful Testing.',
  'Hello, I''m Muhammad Umar, a motivated QA Tester passionate about software quality, identifying issues, and creating better user experiences. I enjoy exploring applications from a user''s perspective to ensure every feature works as expected.',
  '[Your professional email]',
  '',
  '[City, Country]',
  '',
  '[Your LinkedIn profile]',
  '',
  0, 0, 0, 0,
  'Muhammad Umar — QA Tester | Software Quality Assurance',
  'Portfolio of Muhammad Umar, a motivated QA Tester focused on software quality assurance, functional testing, smoke & regression testing, exploratory testing, test case design, UI & usability checks, bug reporting, and basic API testing.',
  'Open to QA Opportunities',
  '',
  1, 0, 0, 0,
  'medium',
  '',
  '',
  ''
) ON DUPLICATE KEY UPDATE id = VALUES(id);

INSERT INTO about_content (id, intro, bio, highlights_json, resume_url) VALUES (
  1,
  'Hello, I’m Muhammad Umar, a motivated QA Tester focused on helping teams deliver reliable, clear, and user-friendly software.',
  'I enjoy testing web applications carefully from an end-user perspective—checking how features behave under everyday workflows as well as unexpected inputs. By combining positive, negative, and boundary value thinking with organized documentation, I aim to spot defects early and communicate findings clearly so they are straightforward to reproduce and resolve.\n\nMy practice centers on functional, smoke, regression, and exploratory testing, along with structured test scenario writing, test case design, UI and usability checks, and basic API verification with Postman. I value clear communication, continuous learning, and take a careful, structured approach to software quality assurance.',
  '["User-first software testing across core workflows, forms, navigation, and edge cases","Structured test scenarios and test cases covering positive, negative, and boundary inputs","Clear bug reports with reproduction steps, expected vs. actual results, and severity notes","Organized documentation and collaboration using Jira, Trello, Google Sheets, and Postman"]',
  ''
) ON DUPLICATE KEY UPDATE id = VALUES(id);

INSERT INTO services (id, title, slug, description, icon, technologies_json, display_order, published) VALUES
  ('srv-1', 'Manual Testing', 'manual-testing', 'Testing applications manually to identify functional and usability issues.', 'CheckSquare', '["End-to-End Checks","User Flows","Defect Detection"]', 1, 1),
  ('srv-2', 'Functional Testing', 'functional-testing', 'Verifying that application features work according to requirements.', 'ClipboardCheck', '["Requirements Verification","Input Validation","Edge Cases"]', 2, 1),
  ('srv-3', 'Smoke & Regression Testing', 'smoke-regression-testing', 'Checking essential functionality and ensuring existing features continue working after changes.', 'RefreshCw', '["Smoke Checklists","Regression Suites","Release Sanity Checks"]', 3, 1),
  ('srv-4', 'Exploratory Testing', 'exploratory-testing', 'Exploring applications to discover unexpected issues and potential weaknesses.', 'Compass', '["Ad-hoc Exploration","Session Notes","Unexpected Behavior"]', 4, 1),
  ('srv-5', 'Test Case Design', 'test-case-design', 'Preparing structured test scenarios and test cases.', 'FileText', '["Test Scenarios","Positive & Negative Cases","Boundary Values"]', 5, 1),
  ('srv-6', 'UI & Usability Testing', 'ui-usability-testing', 'Checking interfaces, navigation, forms, responsiveness, and user experience.', 'Layout', '["Responsive Checks","Cross-Browser UI","Form Usability"]', 6, 1),
  ('srv-7', 'Bug Reporting', 'bug-reporting', 'Documenting issues with clear reproduction steps, expected results, actual results, and severity.', 'Bug', '["Jira","Trello","Reproduction Steps","Severity Notes"]', 7, 1),
  ('srv-8', 'Basic API Testing', 'basic-api-testing', 'Performing basic API checks using Postman.', 'Send', '["Postman","Status Codes","Response Verification"]', 8, 1)
ON DUPLICATE KEY UPDATE id = VALUES(id);

INSERT INTO skills (id, name, category, level, display_order) VALUES
  ('sk-1', 'Manual Testing', 'Core Testing', 0, 1),
  ('sk-2', 'Functional Testing', 'Core Testing', 0, 2),
  ('sk-3', 'Smoke Testing', 'Core Testing', 0, 3),
  ('sk-4', 'Regression Testing', 'Core Testing', 0, 4),
  ('sk-5', 'Exploratory Testing', 'Core Testing', 0, 5),
  ('sk-6', 'Test Scenario Writing', 'Test Design & Coverage', 0, 6),
  ('sk-7', 'Test Case Design', 'Test Design & Coverage', 0, 7),
  ('sk-8', 'Positive & Negative Testing', 'Test Design & Coverage', 0, 8),
  ('sk-9', 'Boundary Value Testing', 'Test Design & Coverage', 0, 9),
  ('sk-10', 'UI & Usability Testing', 'Quality & Reporting', 0, 10),
  ('sk-11', 'Cross-Browser Testing', 'Quality & Reporting', 0, 11),
  ('sk-12', 'Bug Reporting', 'Quality & Reporting', 0, 12),
  ('sk-13', 'Issue Tracking', 'Quality & Reporting', 0, 13),
  ('sk-14', 'Basic API Testing', 'API & Documentation', 0, 14),
  ('sk-15', 'Test Documentation', 'API & Documentation', 0, 15)
ON DUPLICATE KEY UPDATE id = VALUES(id);

INSERT INTO tools (id, name, role, icon, display_order) VALUES
  ('tool-1', 'Jira', 'Issue tracking & bug reporting', 'Jira', 1),
  ('tool-2', 'Trello', 'Kanban boards & task tracking', 'Trello', 2),
  ('tool-3', 'Postman', 'Basic API request checks', 'Postman', 3),
  ('tool-4', 'Google Sheets', 'Test cases & scenario tracking', 'GoogleSheets', 4),
  ('tool-5', 'Microsoft Excel', 'Structured test sheets & matrices', 'Excel', 5),
  ('tool-6', 'Chrome DevTools', 'Console, network & layout inspection', 'ChromeDevTools', 6),
  ('tool-7', 'Google Docs', 'Test notes & collaborative docs', 'GoogleDocs', 7),
  ('tool-8', 'Microsoft Word', 'Formal test reports & summaries', 'Word', 8)
ON DUPLICATE KEY UPDATE id = VALUES(id);

INSERT INTO projects (
  id, title, slug, category, client_type, description,
  technologies_json, main_image, gallery_json, features_json,
  challenge, solution, results, demo_url, github_url,
  featured, display_order, published, device_type, showcase_3d
) VALUES
  (
    'proj-1',
    'E-commerce Website Testing',
    'ecommerce-website-testing',
    'Functional Testing',
    'QA Practice Project',
    'Practice testing project focused on verifying product browsing, shopping cart updates, and checkout workflows with structured positive and negative test scenarios, UI and usability checks, and documented bug reports.',
    '["Google Sheets","Jira","Chrome DevTools","Google Docs"]',
    '/assets/qa-ecommerce-testing.jpg',
    '["/assets/qa-ecommerce-testing.jpg"]',
    '["Functional testing of product browsing, filtering, and shopping workflows","Cart item additions, quantity updates, removals, and checkout validation","Positive and negative test scenarios covering valid and invalid inputs","UI and usability checks across forms, buttons, messages, and layout","Clear bug documentation with reproduction steps, expected vs. actual results"]',
    'Shopping flows involve multiple connected steps where small validation errors in pricing, quantities, or required checkout fields can interrupt the user journey.',
    'Created structured test scenarios in spreadsheets covering end-to-end browsing through checkout, verifying edge cases manually and recording clear defect reports for tracking.',
    'Practice deliverables include organized shopping flow test scenarios, positive/negative test checklists, usability observations, and structured bug report entries.',
    '', '', 1, 1, 1, 'laptop', 1
  ),
  (
    'proj-2',
    'Login & Registration Testing',
    'login-registration-testing',
    'Validation Testing',
    'QA Practice Project',
    'Practice testing project covering login and registration functionality, input validation rules, invalid credential handling, password field behavior, and positive, negative, and boundary test cases.',
    '["Microsoft Excel","Trello","Chrome DevTools","Postman"]',
    '/assets/qa-auth-testing.jpg',
    '["/assets/qa-auth-testing.jpg"]',
    '["Login and registration workflow verification for standard user paths","Input validation checks for required fields, email formats, and whitespace","Invalid credential error handling and clear feedback verification","Password field behavior checks including masking, rules, and confirmation matching","Positive, negative, and boundary value test cases for field length limits"]',
    'Authentication forms must balance smooth sign-in for valid users with predictable validation feedback for mistyped, empty, or boundary-length inputs.',
    'Designed a matrix of positive, negative, and boundary value test cases covering email formats, password lengths, mismatched fields, and basic API response checks in Postman.',
    'Practice deliverables include a categorized authentication test case sheet, boundary input checklist, and sample issue cards organized by severity.',
    '', '', 1, 2, 1, 'laptop', 1
  ),
  (
    'proj-3',
    'Web Application Exploratory Testing',
    'web-application-exploratory-testing',
    'Exploratory Testing',
    'QA Practice Project',
    'Practice testing project centered on open-ended exploration of web application workflows including navigation and link validation, form testing, search functionality, cross-browser checks, and structured bug reporting.',
    '["Chrome DevTools","Jira","Google Sheets","Microsoft Word"]',
    '/assets/qa-exploratory-testing.jpg',
    '["/assets/qa-exploratory-testing.jpg"]',
    '["Navigation menu and internal/external link validation checks","Interactive form testing covering empty, unexpected, and repeated submissions","Search functionality verification including partial keywords and empty-result states","Cross-browser layout and functional consistency checks across desktop browsers","Exploratory testing notes paired with clear bug reproduction documentation"]',
    'Not every issue appears in scripted test cases—broken links, awkward search states, or inconsistent browser behavior often surface through unscripted user exploration.',
    'Performed focused exploratory sessions navigating the application as a first-time user, inspecting console/layout details in Chrome DevTools, and logging findings systematically.',
    'Practice deliverables include exploratory session notes, cross-browser checklist summaries, and structured bug reports ready for issue tracking.',
    '', '', 1, 3, 1, 'laptop', 1
  )
ON DUPLICATE KEY UPDATE id = VALUES(id);
