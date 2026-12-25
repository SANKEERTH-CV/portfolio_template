// Programmatic high-DPI dark-cinema tech textures + full skill data
// mirrored verbatim from Sankeerth C V's Skills.tsx.

export const TECH_SKILLS = [
  { id: 'python',     badge: 'PY',  title: 'Python',      sub: 'AI · ML · Backend',  accent: '#de1b1c' },
  { id: 'typescript', badge: 'TS',  title: 'TypeScript',  sub: 'JavaScript / ES6+',  accent: '#3b82f6' },
  { id: 'django',     badge: 'dj',  title: 'Django',      sub: 'DRF & Auth',         accent: '#22c55e' },
  { id: 'react',      badge: '⚛',   title: 'React',       sub: 'Component UI',       accent: '#38bdf8' },
  { id: 'nextjs',     badge: 'N',   title: 'Next.js',     sub: 'App Router',         accent: '#ededed' },
  { id: 'postgresql', badge: 'SQL', title: 'PostgreSQL',  sub: 'SQLite · DBs',       accent: '#60a5fa' },
  { id: 'firebase',   badge: 'FB',  title: 'Firebase',    sub: 'Auth & Realtime DB', accent: '#f59e0b' },
  { id: 'ollama',     badge: 'LLM', title: 'Ollama',      sub: 'Local LLMs',         accent: '#ededed' },
  { id: 'groq',       badge: '⚡',  title: 'Groq API',    sub: 'Llama 3 Inference',  accent: '#ff2a2b' },
  { id: 'agents',     badge: 'AI',  title: 'AI Agents',   sub: 'RAG & Automation',   accent: '#de1b1c' },
  { id: 'aistudio',   badge: '✦',   title: 'AI Studio',   sub: 'NLP & Modeling',     accent: '#a855f7' },
  { id: 'github',     badge: '</>', title: 'GitHub',      sub: 'Git · Linux · VS',   accent: '#d4d4d8' },
];

export const SKILL_CATEGORIES = [
  {
    title: 'Programming Languages',
    skills: ['Python (AI, ML, Backend)', 'JavaScript / TypeScript', 'C (Core Concepts)'],
  },
  {
    title: 'Web Development',
    skills: [
      'Backend: Django, DRF',
      'Frontend: HTML, CSS, React, Next.js',
      'Databases: SQLite, PostgreSQL, Firebase',
      'Auth: Firebase Auth, Django Auth',
      'Real-Time: Firebase Realtime DB',
    ],
  },
  {
    title: 'AI & Data Science',
    skills: [
      'Machine Learning Fundamentals',
      'Data Preprocessing & Feature Eng.',
      'NLP (Text Classification, Chatbots)',
      'LLM Integration (OpenChat, Groq)',
      'AI Agents & Automation',
      'Model Evaluation',
    ],
  },
  {
    title: 'Tools & Platforms',
    skills: ['Git & GitHub', 'Firebase', 'Ollama (Local LLM)', 'Google AI Studio', 'VS Code', 'Linux & Windows'],
  },
  {
    title: 'Soft Skills',
    skills: ['Analytical Thinking', 'Problem Solving', 'Self-learning Mindset', 'Project Planning', 'Technical Communication'],
  },
];

export function renderTechLogoCanvas(id) {
  const item = TECH_SKILLS.find((t) => t.id === id) || {
    badge: id.slice(0, 3).toUpperCase(),
    title: id,
    sub: '',
    accent: '#de1b1c',
  };
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');

  // Soft accent glow behind the glyph
  const rad = g.createRadialGradient(S * 0.5, S * 0.38, 12, S * 0.5, S * 0.38, 175);
  rad.addColorStop(0, item.accent + '44');
  rad.addColorStop(0.6, item.accent + '12');
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rad;
  g.fillRect(0, 0, S, S);

  // Subtle emblem ring
  g.strokeStyle = item.accent;
  g.lineWidth = 5;
  g.globalAlpha = 0.78;
  g.beginPath();
  g.arc(S * 0.5, S * 0.36, 78, 0, Math.PI * 2);
  g.stroke();
  g.globalAlpha = 1;

  // Emblem text
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const badgeLen = [...item.badge].length;
  const badgeSize = badgeLen <= 2 ? 70 : 54;
  g.font = `700 ${badgeSize}px Oswald, "Arial Narrow", sans-serif`;
  g.fillText(item.badge, S * 0.5, S * 0.365);

  // Title
  g.fillStyle = '#ededed';
  g.font = '600 54px Oswald, "Arial Narrow", sans-serif';
  g.fillText(item.title.toUpperCase(), S * 0.5, S * 0.67);

  // Subtitle
  if (item.sub) {
    g.fillStyle = '#b4b4b4';
    g.font = '400 26px Oswald, "Arial Narrow", sans-serif';
    g.fillText(item.sub.toUpperCase(), S * 0.5, S * 0.80);
  }

  return c;
}
