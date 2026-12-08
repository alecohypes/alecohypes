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
    colors: ['#10B981', '#06B6D4'],
    art: 'health',
    name: 'Health Plan Platform',
    kind: 'Professional · team project · private',
    tagline: 'Subscription health-benefits platform with four portals, a REST API and AWS infrastructure.',
    stack: ['NestJS', 'TypeScript', 'PostgreSQL', 'Vue 3', 'Capacitor', 'AWS CDK', 'Playwright'],
    facts: ['225+ commits · 360 pull requests authored', 'API · Web · Mobile · Infra'],
  },
  {
    slug: 'leadership-management',
    colors: ['#8B5CF6', '#EC4899'],
    art: 'tree',
    name: 'Leadership Management System',
    kind: 'Professional · private',
    tagline: 'Hierarchical leadership and supporter management: admin panel plus a mobile-first field app.',
    stack: ['React', 'TypeScript', 'Laravel', 'Sanctum', 'PostgreSQL', 'TanStack Query'],
    facts: ['Role-based access', 'Two products, one SPA'],
  },
  {
    slug: 'clinic-web-suite',
    colors: ['#F59E0B', '#EF4444'],
    art: 'landing',
    name: 'Clinic Web Suite',
    kind: 'Professional · private',
    tagline: 'Institutional site, subscription plans page and service landing pages for a medical clinic.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Next.js', 'Tailwind CSS', 'GSAP'],
    facts: ['SEO + structured data', 'WhatsApp lead capture'],
  },
  {
    slug: 'oop-chatbots',
    colors: ['#3B82F6', '#22D3EE'],
    art: 'chat',
    name: 'OOP Chatbots',
    kind: 'Academic · public',
    tagline: 'Java chatbots that demonstrate inheritance, interfaces and polymorphism, with a web UI.',
    stack: ['Java 17', 'HTTP server', 'HTML', 'Python'],
    facts: ['Zero external dependencies', 'Computer Engineering coursework'],
    url: 'https://github.com/alecohypes/bot-piada',
  },
];

// Brand colours for technology chips (simple-icons hex where available).
export const TECH_COLORS = {
  NestJS: '#E0234E', TypeScript: '#3178C6', PostgreSQL: '#4169E1', 'Vue 3': '#4FC08D',
  Capacitor: '#119EFF', 'AWS CDK': '#FF9900', Playwright: '#2EAD33', React: '#61DAFB',
  Laravel: '#FF2D20', Sanctum: '#F05340', 'TanStack Query': '#FF4154', HTML: '#E34F26',
  CSS: '#663399', JavaScript: '#F7DF1E', 'Next.js': '#A3A3A3', 'Tailwind CSS': '#06B6D4',
  GSAP: '#0AE448', 'Java 17': '#ED8B00', 'HTTP server': '#22D3EE', Python: '#3776AB',
};

// "About me" code card, rendered as a syntax-highlighted editor window.
// Tokens: k keyword, n name, p punctuation, y key, s string, c comment.
export const ABOUT_CODE = [
  [['c', '// about.ts']],
  [['k', 'const '], ['n', 'gabriel'], ['p', ' = {']],
  [['y', '  role'], ['p', ': '], ['s', "'Full Stack Developer'"], ['p', ',']],
  [['y', '  education'], ['p', ': '], ['s', "'Computer Engineering'"], ['p', ',']],
  [['y', '  currently'], ['p', ': '], ['s', "'Health plan platform — API, 4 portals, Android, AWS'"], ['p', ',']],
  [['y', '  backend'], ['p', ': ['], ['s', "'NestJS'"], ['p', ', '], ['s', "'Laravel'"], ['p', ', '], ['s', "'PostgreSQL'"], ['p', '],']],
  [['y', '  frontend'], ['p', ': ['], ['s', "'Vue 3'"], ['p', ', '], ['s', "'React'"], ['p', ', '], ['s', "'Next.js'"], ['p', '],']],
  [['y', '  mobile'], ['p', ': '], ['s', "'Capacitor + Android'"], ['p', ',']],
  [['y', '  habits'], ['p', ': ['], ['s', "'small PRs'"], ['p', ', '], ['s', "'tests + CI'"], ['p', ', '], ['s', "'secure by default'"], ['p', '],']],
  [['y', '  ai'], ['p', ': '], ['s', "'Claude Code in the daily workflow'"], ['p', ',']],
  [['p', '};']],
];

export const SECTIONS = {
  about: 'About me',
  stack: 'Tech stack',
  projects: 'Featured work',
  activity: 'Contribution activity',
  focus: 'Focus areas',
  contact: "Let's connect",
};
