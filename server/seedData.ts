import type {
  SiteSettings,
  Project,
  Service,
  Skill,
  Tool,
  Testimonial,
  Inquiry,
  AboutData
} from '../src/types/index.ts';

export const initialSeedData: {
  settings: SiteSettings;
  about: AboutData;
  services: Service[];
  skills: Skill[];
  tools: Tool[];
  projects: Project[];
  testimonials: Testimonial[];
  inquiries: Inquiry[];
} = {
  settings: {
    name: "Muhammad Umar",
    title: "QA Tester | Software Quality Assurance",
    roleLabel: "QA TESTER",
    heroHeadline: "Ensuring Software Quality Through Careful Testing.",
    heroSubtitle: "Hello, I'm Muhammad Umar, a motivated QA Tester passionate about software quality, identifying issues, and creating better user experiences. I enjoy exploring applications from a user's perspective to ensure every feature works as expected.",
    email: "[Your professional email]",
    phone: "",
    location: "[City, Country]",
    fiverrUrl: "",
    linkedinUrl: "[Your LinkedIn profile]",
    githubUrl: "",
    completedProjects: 0,
    satisfiedClients: 0,
    yearsExperience: 0,
    countriesServed: 0,
    seoTitle: "Muhammad Umar — QA Tester | Software Quality Assurance",
    seoDescription: "Portfolio of Muhammad Umar, a motivated QA Tester focused on software quality assurance, functional testing, smoke & regression testing, exploratory testing, test case design, UI & usability checks, bug reporting, and basic API testing.",
    availabilityStatus: "Open to QA Opportunities",
    portraitUrl: "",
    hero3dEnabled: true,
    constellationEnabled: false,
    architectureVizEnabled: false,
    aiVizEnabled: false,
    particleDensity: "medium",
    siteUrl: "https://ais-dev-u4zpyefix4qtwnqdxmpnwh-127535298882.asia-east1.run.app"
  },
  about: {
    intro: "Hello, I’m Muhammad Umar, a motivated QA Tester focused on helping teams deliver reliable, clear, and user-friendly software.",
    bio: "I enjoy testing web applications carefully from an end-user perspective—checking how features behave under everyday workflows as well as unexpected inputs. By combining positive, negative, and boundary value thinking with organized documentation, I aim to spot defects early and communicate findings clearly so they are straightforward to reproduce and resolve.\n\nMy practice centers on functional, smoke, regression, and exploratory testing, along with structured test scenario writing, test case design, UI and usability checks, and basic API verification with Postman. I value clear communication, continuous learning, and take a careful, structured approach to software quality assurance.",
    highlights: [
      "User-first software testing across core workflows, forms, navigation, and edge cases",
      "Structured test scenarios and test cases covering positive, negative, and boundary inputs",
      "Clear bug reports with reproduction steps, expected vs. actual results, and severity notes",
      "Organized documentation and collaboration using Jira, Trello, Google Sheets, and Postman"
    ],
    resumeUrl: ""
  },
  services: [
    {
      id: "srv-1",
      title: "Manual Testing",
      slug: "manual-testing",
      description: "Testing applications manually to identify functional and usability issues.",
      icon: "CheckSquare",
      technologies: ["End-to-End Checks", "User Flows", "Defect Detection"],
      displayOrder: 1,
      published: true
    },
    {
      id: "srv-2",
      title: "Functional Testing",
      slug: "functional-testing",
      description: "Verifying that application features work according to requirements.",
      icon: "ClipboardCheck",
      technologies: ["Requirements Verification", "Input Validation", "Edge Cases"],
      displayOrder: 2,
      published: true
    },
    {
      id: "srv-3",
      title: "Smoke & Regression Testing",
      slug: "smoke-regression-testing",
      description: "Checking essential functionality and ensuring existing features continue working after changes.",
      icon: "RefreshCw",
      technologies: ["Smoke Checklists", "Regression Suites", "Release Sanity Checks"],
      displayOrder: 3,
      published: true
    },
    {
      id: "srv-4",
      title: "Exploratory Testing",
      slug: "exploratory-testing",
      description: "Exploring applications to discover unexpected issues and potential weaknesses.",
      icon: "Compass",
      technologies: ["Ad-hoc Exploration", "Session Notes", "Unexpected Behavior"],
      displayOrder: 4,
      published: true
    },
    {
      id: "srv-5",
      title: "Test Case Design",
      slug: "test-case-design",
      description: "Preparing structured test scenarios and test cases.",
      icon: "FileText",
      technologies: ["Test Scenarios", "Positive & Negative Cases", "Boundary Values"],
      displayOrder: 5,
      published: true
    },
    {
      id: "srv-6",
      title: "UI & Usability Testing",
      slug: "ui-usability-testing",
      description: "Checking interfaces, navigation, forms, responsiveness, and user experience.",
      icon: "Layout",
      technologies: ["Responsive Checks", "Cross-Browser UI", "Form Usability"],
      displayOrder: 6,
      published: true
    },
    {
      id: "srv-7",
      title: "Bug Reporting",
      slug: "bug-reporting",
      description: "Documenting issues with clear reproduction steps, expected results, actual results, and severity.",
      icon: "Bug",
      technologies: ["Jira", "Trello", "Reproduction Steps", "Severity Notes"],
      displayOrder: 7,
      published: true
    },
    {
      id: "srv-8",
      title: "Basic API Testing",
      slug: "basic-api-testing",
      description: "Performing basic API checks using Postman.",
      icon: "Send",
      technologies: ["Postman", "Status Codes", "Response Verification"],
      displayOrder: 8,
      published: true
    }
  ],
  skills: [
    // Core Testing
    { id: "sk-1", name: "Manual Testing", category: "Core Testing", level: 0, displayOrder: 1 },
    { id: "sk-2", name: "Functional Testing", category: "Core Testing", level: 0, displayOrder: 2 },
    { id: "sk-3", name: "Smoke Testing", category: "Core Testing", level: 0, displayOrder: 3 },
    { id: "sk-4", name: "Regression Testing", category: "Core Testing", level: 0, displayOrder: 4 },
    { id: "sk-5", name: "Exploratory Testing", category: "Core Testing", level: 0, displayOrder: 5 },

    // Test Design & Coverage
    { id: "sk-6", name: "Test Scenario Writing", category: "Test Design & Coverage", level: 0, displayOrder: 6 },
    { id: "sk-7", name: "Test Case Design", category: "Test Design & Coverage", level: 0, displayOrder: 7 },
    { id: "sk-8", name: "Positive & Negative Testing", category: "Test Design & Coverage", level: 0, displayOrder: 8 },
    { id: "sk-9", name: "Boundary Value Testing", category: "Test Design & Coverage", level: 0, displayOrder: 9 },

    // Quality & Reporting
    { id: "sk-10", name: "UI & Usability Testing", category: "Quality & Reporting", level: 0, displayOrder: 10 },
    { id: "sk-11", name: "Cross-Browser Testing", category: "Quality & Reporting", level: 0, displayOrder: 11 },
    { id: "sk-12", name: "Bug Reporting", category: "Quality & Reporting", level: 0, displayOrder: 12 },
    { id: "sk-13", name: "Issue Tracking", category: "Quality & Reporting", level: 0, displayOrder: 13 },

    // API & Documentation
    { id: "sk-14", name: "Basic API Testing", category: "API & Documentation", level: 0, displayOrder: 14 },
    { id: "sk-15", name: "Test Documentation", category: "API & Documentation", level: 0, displayOrder: 15 }
  ],
  tools: [
    { id: "tool-1", name: "Jira", role: "Issue tracking & bug reporting", icon: "Jira", displayOrder: 1 },
    { id: "tool-2", name: "Trello", role: "Kanban boards & task tracking", icon: "Trello", displayOrder: 2 },
    { id: "tool-3", name: "Postman", role: "Basic API request checks", icon: "Postman", displayOrder: 3 },
    { id: "tool-4", name: "Google Sheets", role: "Test cases & scenario tracking", icon: "GoogleSheets", displayOrder: 4 },
    { id: "tool-5", name: "Microsoft Excel", role: "Structured test sheets & matrices", icon: "Excel", displayOrder: 5 },
    { id: "tool-6", name: "Chrome DevTools", role: "Console, network & layout inspection", icon: "ChromeDevTools", displayOrder: 6 },
    { id: "tool-7", name: "Google Docs", role: "Test notes & collaborative docs", icon: "GoogleDocs", displayOrder: 7 },
    { id: "tool-8", name: "Microsoft Word", role: "Formal test reports & summaries", icon: "Word", displayOrder: 8 }
  ],
  projects: [
    {
      id: "proj-1",
      title: "E-commerce Website Testing",
      slug: "ecommerce-website-testing",
      category: "Functional Testing",
      clientType: "QA Practice Project",
      description: "Practice testing project focused on verifying product browsing, shopping cart updates, and checkout workflows with structured positive and negative test scenarios, UI and usability checks, and documented bug reports.",
      technologies: ["Google Sheets", "Jira", "Chrome DevTools", "Google Docs"],
      mainImage: "/assets/qa-ecommerce-testing.jpg",
      gallery: [
        "/assets/qa-ecommerce-testing.jpg"
      ],
      features: [
        "Functional testing of product browsing, filtering, and shopping workflows",
        "Cart item additions, quantity updates, removals, and checkout validation",
        "Positive and negative test scenarios covering valid and invalid inputs",
        "UI and usability checks across forms, buttons, messages, and layout",
        "Clear bug documentation with reproduction steps, expected vs. actual results"
      ],
      challenge: "Shopping flows involve multiple connected steps where small validation errors in pricing, quantities, or required checkout fields can interrupt the user journey.",
      solution: "Created structured test scenarios in spreadsheets covering end-to-end browsing through checkout, verifying edge cases manually and recording clear defect reports for tracking.",
      results: "Practice deliverables include organized shopping flow test scenarios, positive/negative test checklists, usability observations, and structured bug report entries.",
      demoUrl: "",
      githubUrl: "",
      featured: true,
      displayOrder: 1,
      deviceType: "laptop",
      published: true
    },
    {
      id: "proj-2",
      slug: "login-registration-testing",
      title: "Login & Registration Testing",
      category: "Validation Testing",
      clientType: "QA Practice Project",
      description: "Practice testing project covering login and registration functionality, input validation rules, invalid credential handling, password field behavior, and positive, negative, and boundary test cases.",
      technologies: ["Microsoft Excel", "Trello", "Chrome DevTools", "Postman"],
      mainImage: "/assets/qa-auth-testing.jpg",
      gallery: [
        "/assets/qa-auth-testing.jpg"
      ],
      features: [
        "Login and registration workflow verification for standard user paths",
        "Input validation checks for required fields, email formats, and whitespace",
        "Invalid credential error handling and clear feedback verification",
        "Password field behavior checks including masking, rules, and confirmation matching",
        "Positive, negative, and boundary value test cases for field length limits"
      ],
      challenge: "Authentication forms must balance smooth sign-in for valid users with predictable validation feedback for mistyped, empty, or boundary-length inputs.",
      solution: "Designed a matrix of positive, negative, and boundary value test cases covering email formats, password lengths, mismatched fields, and basic API response checks in Postman.",
      results: "Practice deliverables include a categorized authentication test case sheet, boundary input checklist, and sample issue cards organized by severity.",
      demoUrl: "",
      githubUrl: "",
      featured: true,
      displayOrder: 2,
      deviceType: "laptop",
      published: true
    },
    {
      id: "proj-3",
      slug: "web-application-exploratory-testing",
      title: "Web Application Exploratory Testing",
      category: "Exploratory Testing",
      clientType: "QA Practice Project",
      description: "Practice testing project centered on open-ended exploration of web application workflows including navigation and link validation, form testing, search functionality, cross-browser checks, and structured bug reporting.",
      technologies: ["Chrome DevTools", "Jira", "Google Sheets", "Microsoft Word"],
      mainImage: "/assets/qa-exploratory-testing.jpg",
      gallery: [
        "/assets/qa-exploratory-testing.jpg"
      ],
      features: [
        "Navigation menu and internal/external link validation checks",
        "Interactive form testing covering empty, unexpected, and repeated submissions",
        "Search functionality verification including partial keywords and empty-result states",
        "Cross-browser layout and functional consistency checks across desktop browsers",
        "Exploratory testing notes paired with clear bug reproduction documentation"
      ],
      challenge: "Not every issue appears in scripted test cases—broken links, awkward search states, or inconsistent browser behavior often surface through unscripted user exploration.",
      solution: "Performed focused exploratory sessions navigating the application as a first-time user, inspecting console/layout details in Chrome DevTools, and logging findings systematically.",
      results: "Practice deliverables include exploratory session notes, cross-browser checklist summaries, and structured bug reports ready for issue tracking.",
      demoUrl: "",
      githubUrl: "",
      featured: true,
      displayOrder: 3,
      deviceType: "laptop",
      published: true
    }
  ],
  testimonials: [],
  inquiries: []
};
