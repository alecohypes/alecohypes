// Single source of truth for static profile content.
// Every technology below was verified in repository code (package.json, composer.json,
// workflows, Dockerfiles, config files) during the profile audit.

export const PROFILE = {
  login: 'alecohypes',
  name: 'Gabriel Alecrim',
  role: 'Desenvolvedor Full Stack',
  track: 'Engenharia da Computação',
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
    group: 'Banco de dados',
    items: [
      { label: 'PostgreSQL', icon: 'postgresql' },
      { label: 'TypeORM', icon: 'typeorm' },
      { label: 'SQL', icon: null },
    ],
  },
  {
    group: 'DevOps & Infraestrutura',
    items: [
      { label: 'Docker', icon: 'docker' },
      { label: 'AWS CDK', icon: null },
      { label: 'GitHub Actions', icon: 'githubactions' },
      { label: 'Nginx', icon: 'nginx' },
      { label: 'Vercel', icon: 'vercel' },
    ],
  },
  {
    group: 'Testes & Qualidade',
    items: [
      { label: 'Jest', icon: 'jest' },
      { label: 'Vitest', icon: 'vitest' },
      { label: 'Playwright', icon: null },
      { label: 'CodeQL', icon: null },
      { label: 'Dependabot', icon: 'dependabot' },
    ],
  },
  {
    group: 'IA & Ferramentas',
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
    name: 'Plataforma de Planos de Saúde',
    kind: 'Profissional · projeto em equipe · privado',
    tagline: 'Plataforma de assinatura de benefícios de saúde com quatro portais, API REST e infraestrutura na AWS.',
    stack: ['NestJS', 'TypeScript', 'PostgreSQL', 'Vue 3', 'Capacitor', 'AWS CDK', 'Playwright'],
    facts: ['225+ commits · 360 pull requests', 'API · Web · Mobile · Infra'],
  },
  {
    slug: 'leadership-management',
    colors: ['#8B5CF6', '#EC4899'],
    art: 'tree',
    name: 'Sistema de Gestão de Lideranças',
    kind: 'Profissional · privado',
    tagline: 'Gestão hierárquica de lideranças e apoiadores: painel administrativo e app mobile-first para campo.',
    stack: ['React', 'TypeScript', 'Laravel', 'Sanctum', 'PostgreSQL', 'TanStack Query'],
    facts: ['Acesso por perfil', 'Dois produtos, uma SPA'],
  },
  {
    slug: 'clinic-web-suite',
    colors: ['#F59E0B', '#EF4444'],
    art: 'landing',
    name: 'Sites da Clínica',
    kind: 'Profissional · privado',
    tagline: 'Site institucional, página de planos de assinatura e landing pages de exames para uma clínica médica.',
    stack: ['HTML', 'CSS', 'JavaScript', 'Next.js', 'Tailwind CSS', 'GSAP'],
    facts: ['SEO + dados estruturados', 'Captação de leads via WhatsApp'],
  },
  {
    slug: 'oop-chatbots',
    colors: ['#3B82F6', '#22D3EE'],
    art: 'chat',
    name: 'Chatbots POO',
    kind: 'Acadêmico · público',
    tagline: 'Chatbots em Java que demonstram herança, interfaces e polimorfismo, com interface web.',
    stack: ['Java 17', 'Servidor HTTP', 'HTML', 'Python'],
    facts: ['Sem dependências externas', 'Disciplina de Engenharia da Computação'],
    url: 'https://github.com/alecohypes/bot-piada',
  },
];

// Brand colours for technology chips (simple-icons hex where available).
export const TECH_COLORS = {
  NestJS: '#E0234E', TypeScript: '#3178C6', PostgreSQL: '#4169E1', 'Vue 3': '#4FC08D',
  Capacitor: '#119EFF', 'AWS CDK': '#FF9900', Playwright: '#2EAD33', React: '#61DAFB',
  Laravel: '#FF2D20', Sanctum: '#F05340', 'TanStack Query': '#FF4154', HTML: '#E34F26',
  CSS: '#663399', JavaScript: '#F7DF1E', 'Next.js': '#A3A3A3', 'Tailwind CSS': '#06B6D4',
  GSAP: '#0AE448', 'Java 17': '#ED8B00', 'Servidor HTTP': '#22D3EE', Python: '#3776AB',
};

// "About me" code card, rendered as a syntax-highlighted editor window.
// Tokens: k keyword, n name, p punctuation, y key, s string, c comment.
export const ABOUT_CODE = [
  [['c', '// sobre.ts']],
  [['k', 'const '], ['n', 'gabriel'], ['p', ' = {']],
  [['y', '  cargo'], ['p', ': '], ['s', "'Desenvolvedor Full Stack'"], ['p', ',']],
  [['y', '  formacao'], ['p', ': '], ['s', "'Engenharia da Computação'"], ['p', ',']],
  [['y', '  agora'], ['p', ': '], ['s', "'Plataforma de saúde — API, 4 portais, Android, AWS'"], ['p', ',']],
  [['y', '  backend'], ['p', ': ['], ['s', "'NestJS'"], ['p', ', '], ['s', "'Laravel'"], ['p', ', '], ['s', "'PostgreSQL'"], ['p', '],']],
  [['y', '  frontend'], ['p', ': ['], ['s', "'Vue 3'"], ['p', ', '], ['s', "'React'"], ['p', ', '], ['s', "'Next.js'"], ['p', '],']],
  [['y', '  mobile'], ['p', ': '], ['s', "'Capacitor + Android'"], ['p', ',']],
  [['y', '  habitos'], ['p', ': ['], ['s', "'PRs pequenos'"], ['p', ', '], ['s', "'testes + CI'"], ['p', ', '], ['s', "'segurança por padrão'"], ['p', '],']],
  [['y', '  ia'], ['p', ': '], ['s', "'Claude Code no dia a dia'"], ['p', ',']],
  [['p', '};']],
];

export const SECTIONS = {
  about: 'Sobre mim',
  stack: 'Tecnologias',
  projects: 'Projetos em destaque',
  activity: 'Atividade no GitHub',
  focus: 'Áreas de foco',
  contact: 'Vamos conversar',
};
