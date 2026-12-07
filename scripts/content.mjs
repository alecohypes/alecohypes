// Single source of truth for static profile content.
// Every technology below was verified in repository code (package.json, composer.json,
// workflows, Dockerfiles, config files) during the profile audit.

export const PROFILE = {
  login: 'alecohypes',
  name: 'Gabriel Alecrim',
  role: 'Full Stack Developer',
  track: 'Computer Engineering',
};

// `icon` is a simple-icons slug; `null` renders a neutral monogram glyph.
export const STACK = [
  {
    group: 'Frontend',
    items: [
      { label: 'TypeScript', icon: 'typescript' },
      { label: 'JavaScript', icon: 'javascript' },
      { label: 'Vue 3', icon: 'vuedotjs' },
      { label: 'React', icon: 'react' },
      { label: 'Next.js', icon: 'nextdotjs' },
      { label: 'Tailwind CSS', icon: 'tailwindcss' },
      { label: 'Vite', icon: 'vite' },
      { label: 'HTML', icon: 'html5' },
      { label: 'CSS', icon: 'css' },
    ],
  },
  {
    group: 'Backend',
    items: [
      { label: 'Node.js', icon: 'nodedotjs' },
      { label: 'NestJS', icon: 'nestjs' },
      { label: 'PHP', icon: 'php' },
      { label: 'Laravel', icon: 'laravel' },
      { label: 'Java', icon: 'openjdk' },
      { label: 'REST / OpenAPI', icon: 'swagger' },
    ],
  },
  {
    group: 'Mobile',
    items: [
      { label: 'Capacitor', icon: 'capacitor' },
      { label: 'Android', icon: 'android' },
    ],
  },
  {
    group: 'Databases',
    items: [
      { label: 'PostgreSQL', icon: 'postgresql' },
      { label: 'TypeORM', icon: 'typeorm' },
      { label: 'SQL', icon: null },
    ],
  },
  {
    group: 'DevOps & Infrastructure',
    items: [
      { label: 'Docker', icon: 'docker' },
      { label: 'AWS CDK', icon: null },
      { label: 'GitHub Actions', icon: 'githubactions' },
      { label: 'Nginx', icon: 'nginx' },
      { label: 'Vercel', icon: 'vercel' },
    ],
  },
  {
    group: 'Testing & Quality',
    items: [
      { label: 'Jest', icon: 'jest' },
      { label: 'Vitest', icon: 'vitest' },
      { label: 'Playwright', icon: null },
      { label: 'CodeQL', icon: null },
      { label: 'Dependabot', icon: 'dependabot' },
    ],
  },
  {
    group: 'AI & Tooling',
    items: [
      { label: 'Claude Code', icon: 'claude' },
      { label: 'Git', icon: 'git' },
      { label: 'Python', icon: 'python' },
    ],
  },
];

// Featured work. Private client repositories are described at a high level only:
// no repository links, client data, partner names, credentials or code.
export const PROJECTS = [
  {
    slug: 'health-plan-platform',
    name: 'Health Plan Platform',
    kind: 'Professional · team project · private',
    tagline: 'Subscription health-benefits platform with four portals, a REST API and AWS infrastructure.',
    stack: ['NestJS', 'TypeScript', 'PostgreSQL', 'Vue 3', 'Capacitor', 'AWS CDK', 'Playwright'],
    facts: ['225+ commits · 360 pull requests authored', 'API · Web · Mobile · Infra'],
  },
  {
    slug: 'leadership-management',
    name: 'Leadership Management System',
    kind: 'Professional · private',
    tagline: 'Hierarchical leadership and supporter management: admin panel plus a mobile-first field app.',
    stack: ['React', 'TypeScript', 'Laravel', 'Sanctum', 'PostgreSQL', 'TanStack Query'],
    facts: ['Role-based access', 'Two products, one SPA'],
  },
  {
    slug: 'clinic-web-suite',
    name: 'Clinic Web Suite',
    kind: 'Professional · private',
    tagline: 'Institutional site, subscription plans page and service landing pages for a medical clinic.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Next.js', 'Tailwind CSS', 'GSAP'],
    facts: ['SEO + structured data', 'WhatsApp lead capture'],
  },
  {
    slug: 'oop-chatbots',
    name: 'OOP Chatbots',
    kind: 'Academic · public',
    tagline: 'Java chatbots that demonstrate inheritance, interfaces and polymorphism, with a web UI.',
    stack: ['Java 17', 'HTTP server', 'HTML', 'Python'],
    facts: ['Zero external dependencies', 'Computer Engineering coursework'],
    url: 'https://github.com/alecohypes/bot-piada',
  },
];
