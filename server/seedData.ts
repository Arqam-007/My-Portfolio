import type {
  SiteSettings,
  Project,
  Service,
  Skill,
  Testimonial,
  Inquiry,
  AboutData
} from '../src/types/index.ts';

export const initialSeedData: {
  settings: SiteSettings;
  about: AboutData;
  services: Service[];
  skills: Skill[];
  projects: Project[];
  testimonials: Testimonial[];
  inquiries: Inquiry[];
} = {
  settings: {
    name: "Arqam Butt",
    title: "Software Engineer",
    roleLabel: "SOFTWARE ENGINEER • FREELANCER",
    heroHeadline: "Building Digital Products That Move Businesses Forward.",
    heroSubtitle: "Software Engineer specializing in modern web applications, mobile apps, backend systems, AI integrations and cloud infrastructure.",
    email: "arqamb887@gmail.com",
    phone: "+92 300 0000000",
    fiverrUrl: "https://www.fiverr.com/arqambutt",
    linkedinUrl: "https://www.linkedin.com/in/arqambutt",
    githubUrl: "https://github.com/arqambutt",
    completedProjects: 120,
    satisfiedClients: 85,
    yearsExperience: 6,
    countriesServed: 18,
    seoTitle: "Arqam Butt | Software Engineer & Full-Stack Developer",
    seoDescription: "Arqam Butt is a Software Engineer specializing in full-stack web applications, mobile apps, backend systems, AI integrations, cloud infrastructure and DevOps.",
    availabilityStatus: "Available for New Projects",
    portraitUrl: "/assets/arqam-butt-portrait.png",
    hero3dEnabled: true,
    constellationEnabled: true,
    architectureVizEnabled: true,
    aiVizEnabled: true,
    particleDensity: "medium",
    siteUrl: "https://ais-dev-u4zpyefix4qtwnqdxmpnwh-127535298882.asia-east1.run.app"
  },
  about: {
    intro: "Senior Full-Stack Software Engineer with 6+ years of production experience designing and deploying robust, scalable digital systems for international clients, funded startups, and established enterprises.",
    bio: "I specialize in bridging the gap between business objectives and engineering excellence. Whether crafting high-performance React and Next.js applications, building native and cross-platform mobile apps, designing event-driven distributed backends, or setting up Kubernetes cloud infrastructure, I deliver production-ready software built for longevity.",
    highlights: [
      "End-to-end architecture from discovery and system design to production cloud deployment",
      "High reliability with CI/CD pipelines, containerization, and automated test coverage",
      "Direct client collaboration with agile sprints, transparent milestones, and clear documentation",
      "Capable of leading independent engineering efforts or coordinating with specialized development teams"
    ],
    resumeUrl: "#"
  },
  services: [
    {
      id: "srv-1",
      title: "Web Development",
      slug: "web-development",
      description: "Modern web applications, SaaS platforms, high-throughput portals, and interactive digital interfaces engineered for speed, SEO, and scalable architectures.",
      icon: "Globe",
      technologies: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Zustand"],
      displayOrder: 1,
      published: true
    },
    {
      id: "srv-2",
      title: "Mobile App Development",
      slug: "mobile-development",
      description: "Cross-platform iOS and Android mobile applications built with native performance, offline synchronization, real-time messaging, and device hardware APIs.",
      icon: "Smartphone",
      technologies: ["React Native", "Expo", "Flutter", "iOS & Android", "Firebase"],
      displayOrder: 2,
      published: true
    },
    {
      id: "srv-3",
      title: "Backend Development & APIs",
      slug: "backend-apis",
      description: "Scalable REST & GraphQL APIs, microservices, secure authentication, transactional databases, and payment gateway escrow systems.",
      icon: "Server",
      technologies: ["Node.js", "Express", "NestJS", "FastAPI", "MongoDB", "PostgreSQL"],
      displayOrder: 3,
      published: true
    },
    {
      id: "srv-4",
      title: "DevOps & Cloud",
      slug: "devops-cloud",
      description: "Zero-drift Docker containerization, Kubernetes orchestration, CI/CD automated deployment pipelines, and resilient multi-cloud infrastructure.",
      icon: "Cloud",
      technologies: ["Docker", "Kubernetes", "AWS", "GitHub Actions", "Terraform", "Nginx"],
      displayOrder: 4,
      published: true
    },
    {
      id: "srv-5",
      title: "AI Integration & Automation",
      slug: "ai-integration",
      description: "Production LLM orchestration, custom copilots, computer vision, vector database semantic retrieval, and automated business workflow pipelines.",
      icon: "Cpu",
      technologies: ["Gemini API", "OpenAI API", "LangChain", "Vector DBs", "Python"],
      displayOrder: 5,
      published: true
    },
    {
      id: "srv-6",
      title: "Unity Game Development",
      slug: "unity-game-development",
      description: "Real-time 3D interactive applications, game mechanics, physics simulation, cross-platform deployment, and custom gameplay systems in Unity and C#.",
      icon: "Gamepad2",
      technologies: ["Unity", "C#", "Gameplay Systems", "3D Physics", "Multiplayer"],
      displayOrder: 6,
      published: true
    }
  ],
  skills: [
    // Frontend
    { id: "sk-1", name: "React / Next.js", category: "Frontend", level: 95, displayOrder: 1 },
    { id: "sk-2", name: "TypeScript / JavaScript", category: "Frontend", level: 95, displayOrder: 2 },
    { id: "sk-3", name: "Tailwind CSS", category: "Frontend", level: 92, displayOrder: 3 },
    { id: "sk-4", name: "State Management (Zustand/Redux)", category: "Frontend", level: 90, displayOrder: 4 },
    { id: "sk-5", name: "HTML5 & Modern CSS", category: "Frontend", level: 95, displayOrder: 5 },

    // Mobile
    { id: "sk-6", name: "React Native & Expo", category: "Mobile", level: 90, displayOrder: 1 },
    { id: "sk-7", name: "Flutter", category: "Mobile", level: 85, displayOrder: 2 },
    { id: "sk-8", name: "Mobile App Store Deployments", category: "Mobile", level: 88, displayOrder: 3 },

    // Backend
    { id: "sk-9", name: "Node.js & Express", category: "Backend", level: 95, displayOrder: 1 },
    { id: "sk-10", name: "NestJS", category: "Backend", level: 86, displayOrder: 2 },
    { id: "sk-11", name: "Python / FastAPI", category: "Backend", level: 82, displayOrder: 3 },
    { id: "sk-12", name: "REST & GraphQL APIs", category: "Backend", level: 94, displayOrder: 4 },

    // Database
    { id: "sk-13", name: "MongoDB & Mongoose", category: "Database", level: 92, displayOrder: 1 },
    { id: "sk-14", name: "PostgreSQL & Prisma", category: "Database", level: 88, displayOrder: 2 },
    { id: "sk-15", name: "Firebase & Supabase", category: "Database", level: 90, displayOrder: 3 },
    { id: "sk-16", name: "Redis Caching", category: "Database", level: 85, displayOrder: 4 },

    // DevOps
    { id: "sk-17", name: "Docker Containerization", category: "DevOps", level: 90, displayOrder: 1 },
    { id: "sk-18", name: "Kubernetes & Clusters", category: "DevOps", level: 82, displayOrder: 2 },
    { id: "sk-19", name: "CI/CD (GitHub Actions / GitLab)", category: "DevOps", level: 89, displayOrder: 3 },
    { id: "sk-20", name: "AWS & Google Cloud Platform", category: "DevOps", level: 86, displayOrder: 4 },

    // Other
    { id: "sk-21", name: "Three.js & WebGL", category: "Other", level: 80, displayOrder: 1 },
    { id: "sk-22", name: "AI APIs & LLM Integration", category: "Other", level: 88, displayOrder: 2 },
    { id: "sk-23", name: "Unity & Game Development", category: "Other", level: 75, displayOrder: 3 }
  ],
  projects: [
    {
      id: "proj-1",
      title: "Urlaubi",
      slug: "urlaubi",
      category: "Web",
      clientType: "International Logistics Startup",
      description: "Cross-border transportation and item-transport platform connecting passengers and service providers across international travel routes.",
      technologies: ["React", "Node.js", "Express", "MongoDB", "Tailwind CSS", "Socket.io", "Stripe"],
      mainImage: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80"
      ],
      features: [
        "Interactive route search and multi-country route matching algorithm",
        "Real-time luggage and cargo item dimensions calculator",
        "Direct verified driver messaging with multi-language support",
        "Integrated escrow payment system for secure booking completion",
        "Comprehensive driver verification and ID document moderation panel"
      ],
      challenge: "Handling complex cross-border logistics constraints, multi-currency conversions, and synchronizing route schedules with unpredictable travel timetables.",
      solution: "Architected an event-driven Node.js backend with MongoDB spatial indexing for route discovery, paired with WebSockets for instantaneous seat reservation and status alerts.",
      results: "Successfully handled international pilot routes with sub-100ms query latency, processing over 1,500 monthly booking requests seamlessly.",
      demoUrl: "https://urlaubi.example.com",
      githubUrl: "",
      featured: true,
      displayOrder: 1,
      deviceType: "laptop",
      published: true
    },
    {
      id: "proj-2",
      slug: "duckdash",
      title: "DuckDash",
      category: "SaaS",
      clientType: "Gaming & Prize Platform",
      description: "Modern interactive web platform built using Next.js and Node.js with rich administrative prize-management and live event functionality.",
      technologies: ["Next.js", "TypeScript", "Node.js", "PostgreSQL", "Tailwind CSS", "Redis", "Framer Motion"],
      mainImage: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80"
      ],
      features: [
        "Real-time event live leaderboard and leaderboard animations",
        "Granular administrative prize distribution and inventory engine",
        "High-concurrency anti-cheat rate-limiting with Redis tokens",
        "Automated winner notifications via email and webhooks",
        "Interactive canvas particle animations for celebratory prize reveals"
      ],
      challenge: "Preventing race conditions during split-second prize claims under sudden traffic spikes of thousands of concurrent users.",
      solution: "Implemented transactional database locks alongside an in-memory Redis claim queue, preventing duplicate prize claims with 100% data integrity.",
      results: "Maintained zero downtime during peak promotional events with 15,000+ simultaneous participants.",
      demoUrl: "https://duckdash.example.com",
      githubUrl: "",
      featured: true,
      displayOrder: 2,
      deviceType: "desktop",
      published: true
    },
    {
      id: "proj-3",
      slug: "influencer-native",
      title: "Influencer Native",
      category: "Mobile",
      clientType: "Influencer Marketing Agency",
      description: "Full-featured mobile application with authentication, role-based campaigns, bidding engine, Firebase real-time chat, and escrow payment processing.",
      technologies: ["React Native", "Expo", "Firebase", "Node.js", "Express", "Stripe Escrow", "Redux Toolkit"],
      mainImage: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1200&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=1200&q=80"
      ],
      features: [
        "Separate dedicated workflows for Brands and Content Creators",
        "Campaign discovery with smart category, follower-count, and engagement filters",
        "Live proposal bidding system with counter-offer negotiations",
        "End-to-end encrypted real-time chat with photo and contract attachments",
        "Milestone-based escrow payment release upon content submission verification"
      ],
      challenge: "Building a responsive, native-feeling mobile experience across both iOS and Android with complex state management and instant push notifications.",
      solution: "Created an optimized React Native architecture using modular component design, smooth gesture navigation, and Firebase Cloud Messaging.",
      results: "Launched to 500+ vetted creators, cutting brand-creator hiring turnaround time from 2 weeks to under 48 hours.",
      demoUrl: "https://influencernative.example.com",
      githubUrl: "",
      featured: true,
      displayOrder: 3,
      deviceType: "mobile",
      published: true
    },
    {
      id: "proj-4",
      slug: "silkie-herbs",
      title: "Silkie Herbs",
      category: "AI",
      clientType: "Health & Botanical Tech",
      description: "AI-powered wellness application involving image analysis, structured herbal ingredient results, subscription models, and consultation booking workflows.",
      technologies: ["React", "FastAPI", "Python", "Computer Vision", "Tailwind CSS", "MongoDB", "Stripe"],
      mainImage: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1200&q=80",
        "https://images.unsplash.com/photo-1512069772995-ec65ed45afd6?auto=format&fit=crop&w=1200&q=80"
      ],
      features: [
        "Camera/image upload pipeline with automated plant & botanical recognition",
        "Structured wellness recommendations citing verified botanical research",
        "Recurring subscription plan management with flexible customer tiering",
        "Tele-consultation booking calendar with automated timezone scheduling",
        "Personalized client wellness dashboard with historical progress tracking"
      ],
      challenge: "Ensuring low-latency analysis while processing high-resolution user photos on mobile networks and maintaining clean scientific reporting.",
      solution: "Implemented client-side image compression coupled with asynchronous API processing jobs and webhook callbacks for real-time progress updates.",
      results: "Delivered 98.4% plant identification accuracy and helped onboard over 4,000 active monthly subscribers.",
      demoUrl: "https://silkieherbs.example.com",
      githubUrl: "",
      featured: true,
      displayOrder: 4,
      deviceType: "mobile",
      published: true
    },
    {
      id: "proj-5",
      slug: "cloudpulse-devops",
      title: "CloudPulse Infrastructure Engine",
      category: "DevOps",
      clientType: "Enterprise Cloud Consultancy",
      description: "Automated Kubernetes cluster provisioning and observability toolchain with GitOps pipeline integration and instant deployment rollback controls.",
      technologies: ["Docker", "Kubernetes", "Golang", "Node.js", "Prometheus", "Terraform", "React"],
      mainImage: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=1200&q=80",
      gallery: [
        "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=1200&q=80"
      ],
      features: [
        "One-click multi-cloud environment replication on AWS and GCP",
        "Automated SSL certificates, ingress routing, and health checks",
        "Real-time CPU/Memory telemetry streaming via WebSocket",
        "Audit log compliance and role-based access management"
      ],
      challenge: "Standardizing heterogeneous microservice deployments across legacy virtual servers and modern cloud clusters.",
      solution: "Engineered unified Helm charts and automated GitHub Actions workflows that trigger zero-downtime blue/green deployments.",
      results: "Reduced client release deployment cycles from 4 hours of manual steps to under 7 minutes of automated pipelines.",
      demoUrl: "",
      githubUrl: "",
      featured: false,
      displayOrder: 5,
      deviceType: "desktop",
      published: true
    }
  ],
  testimonials: [
    {
      id: "test-1",
      clientName: "David Sterling",
      position: "Founder & CEO",
      company: "Sterling Mobility (UK)",
      testimonial: "Arqam delivered our platform architecture from scratch. His attention to detail, deep understanding of scalable backend systems, and speed of delivery were exceptional. He transformed our complex requirements into a streamlined web app that our users love.",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      platform: "Fiverr Pro Client",
      published: true,
      displayOrder: 1
    },
    {
      id: "test-2",
      clientName: "Marcus Vance",
      position: "Product Director",
      company: "AppLaunch Studios (USA)",
      testimonial: "Working with Arqam was a breath of fresh air. He solved technical challenges on our mobile React Native app that two prior developers failed to fix. Clean code, prompt communication, and true engineering expertise.",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      platform: "Fiverr Client",
      published: true,
      displayOrder: 2
    },
    {
      id: "test-3",
      clientName: "Elena Rostova",
      position: "Head of Operations",
      company: "NovaTech Logistics (Germany)",
      testimonial: "Highly recommended for any serious web or backend engineering project. Arqam structured our database, built reliable REST endpoints, and deployed our Docker environment seamlessly. A truly dependable software engineer.",
      avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
      rating: 5,
      platform: "Direct Client",
      published: true,
      displayOrder: 3
    }
  ],
  inquiries: [
    {
      id: "inq-1",
      name: "Julian Meyer",
      email: "julian@meyersoft.de",
      company: "Meyer Logistics GmbH",
      projectType: "Web Application",
      budget: "$5,000 - $10,000",
      message: "We need a full-stack dashboard built in Next.js and Node.js with real-time freight tracking and driver management. Are you available for a project starting this month?",
      status: "New",
      createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
    },
    {
      id: "inq-2",
      name: "Sarah Jenkins",
      email: "sarah@luminahealth.io",
      company: "Lumina Health",
      projectType: "Mobile App",
      budget: "$10,000+",
      message: "Looking for a senior React Native developer to build our telehealth patient consultation app with video calling and calendar scheduling.",
      status: "Contacted",
      createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
    }
  ]
};
