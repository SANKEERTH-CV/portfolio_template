// Scene four's measured geometry — 9-card symmetric amphitheater showcasing
// Sankeerth C V's Selected Works sourced from https://github.com/SANKEERTH-CV.

export const FRAME = [1600, 900];

export const CARDS = [
  {
    id: 'rbac_rag',
    num: '01',
    badge: 'RBAC',
    repo: 'SANKEERTH-CV/rbac_rag_systems',
    title: 'RAG Nexus (RBAC)',
    category: 'Enterprise AI / Django',
    desc: 'Role-based access controlled RAG chatbot with Django, FAISS & Groq Llama-3.1.',
    stack: ['Django 6', 'FAISS', 'Groq API', 'HuggingFace'],
    link: 'https://github.com/SANKEERTH-CV/rbac_rag_systems',
    box: [580, 48, 440, 275],
    depth: 0.55,
    tint: [0.87, 0.14, 0.16],
  },
  {
    id: 'hand_cricket',
    num: '02',
    badge: 'LIVE',
    repo: 'SANKEERTH-CV/django',
    title: 'Hand Cricket',
    category: 'Web App / Multiplayer',
    desc: 'Real-time multiplayer game using Django & Firebase.',
    stack: ['Django', 'Firebase', 'JavaScript'],
    img: 'public/projects/hand_cricket.png',
    link: 'https://github.com/SANKEERTH-CV/django',
    box: [204, 128, 346, 216],
    depth: 0.45,
    tint: [0.22, 0.52, 0.88],
  },
  {
    id: 'finarag',
    num: '03',
    badge: 'OCR',
    repo: 'SANKEERTH-CV/rag_with_pdf_and_images',
    title: 'FinaRAG Assistant',
    category: 'AI / LangChain & OCR',
    desc: 'Financial PDF & image OCR assistant powered by LangChain, FAISS & Groq.',
    stack: ['Python', 'LangChain', 'Tesseract OCR', 'Streamlit'],
    link: 'https://github.com/SANKEERTH-CV/rag_with_pdf_and_images',
    box: [1050, 128, 346, 216],
    depth: 0.45,
    tint: [0.95, 0.58, 0.22],
  },
  {
    id: 'arya_chatbot',
    num: '04',
    badge: 'RAG',
    repo: 'SANKEERTH-CV/AI_AGENT',
    title: 'ARYA Chatbot',
    category: 'AI Agent / RAG',
    desc: 'Intelligent agent built with Python, Ollama, and OpenChat.',
    stack: ['Python', 'Ollama', 'OpenChat'],
    img: 'public/projects/arya_bg.jpg',
    link: 'https://github.com/SANKEERTH-CV/AI_AGENT',
    box: [42, 378, 336, 210],
    depth: 0.24,
    tint: [0.87, 0.14, 0.16],
  },
  {
    id: 'exam_notes_gen',
    num: '05',
    badge: 'PDF',
    repo: 'SANKEERTH-CV/personal-tutor-bot',
    title: 'Exam Notes Gen',
    category: 'AI / Automation',
    desc: 'PDF analysis & summary generation using Groq API (Llama 3).',
    stack: ['Python', 'Groq API', 'Llama 3'],
    img: 'public/projects/exam_notes.png',
    link: 'https://github.com/SANKEERTH-CV/personal-tutor-bot',
    box: [406, 366, 288, 180],
    depth: 0.72,
    tint: [0.56, 0.36, 0.92],
  },
  {
    id: 'fake_job_logic',
    num: '06',
    badge: 'ML',
    repo: 'SANKEERTH-CV/IDS_PROJECT-SNGCET-FAKE_JOB_DETECTION',
    title: 'Fake Job Logic',
    category: 'Data Science / ML',
    desc: 'Fraud detection system using Logistic Regression & NLP.',
    stack: ['Python', 'Scikit-Learn', 'NLP'],
    img: 'public/projects/fakejob_bg.jpg',
    link: 'https://github.com/SANKEERTH-CV/IDS_PROJECT-SNGCET-FAKE_JOB_DETECTION',
    box: [906, 366, 288, 180],
    depth: 0.72,
    tint: [0.92, 0.24, 0.22],
  },
  {
    id: 'truth_or_dare',
    num: '07',
    badge: 'WEB',
    repo: 'SANKEERTH-CV/truth-or-dare',
    title: 'Truth or Dare',
    category: 'Full-Stack / Django',
    desc: 'Interactive multiplayer party game built with Django & deployed on Vercel.',
    stack: ['Python', 'Django', 'WhiteNoise', 'Vercel'],
    link: 'https://github.com/SANKEERTH-CV/truth-or-dare',
    demo: 'https://truth-or-dare-tan.vercel.app',
    box: [1222, 378, 336, 210],
    depth: 0.24,
    tint: [0.94, 0.36, 0.56],
  },
  {
    id: 'sentiment_analysis',
    num: '08',
    badge: 'NLP',
    repo: 'SANKEERTH-CV/SENTIMENT-ANALYSIS',
    title: 'Sentiment Analysis',
    category: 'Machine Learning / NLP',
    desc: 'Linear regression sentiment classification model in Python & Jupyter.',
    stack: ['Python', 'Jupyter Notebook', 'Regression'],
    link: 'https://github.com/SANKEERTH-CV/SENTIMENT-ANALYSIS',
    box: [195, 616, 336, 210],
    depth: 0.12,
    tint: [0.28, 0.74, 0.62],
  },
  {
    id: 'esports_web',
    num: '09',
    badge: 'UI',
    repo: 'SANKEERTH-CV/Esports-',
    title: 'Esports Web',
    category: 'Frontend / Web Design',
    desc: 'Responsive esports showcase crafted with HTML5, CSS3 & animated visuals.',
    stack: ['HTML5', 'CSS3', 'Animation'],
    link: 'https://github.com/SANKEERTH-CV/Esports-',
    box: [1069, 616, 336, 210],
    depth: 0.12,
    tint: [0.92, 0.45, 0.18],
  },
];

// Central figure standing inside the floor circle (376x1162 -> aspect ~0.3235)
export const PERSON = { x: 742, y: 446, w: 116, h: 358 };

// Floor lit ellipses (centre x, centre y, rx, ry) and overhead ring
export const FLOOR_OUT = [798, 735, 372, 80];
export const FLOOR_IN = [798, 741, 240, 57];
export const RING = [802, 34, 392, 148];

/** Cover-fit the reference frame onto a viewport. */
export function fitCover(w, h) {
  const s = Math.max(w / FRAME[0], h / FRAME[1]);
  return { s, ox: (w - FRAME[0] * s) / 2, oy: (h - FRAME[1] * s) / 2 };
}

// Portrait recomposition: curated 6-card layout around the figure;
// all 9 projects remain accessible via the "All 9 GitHub Works" drawer.
export const PORTRAIT = new Map([
  [0, { cx: 0.50, cy: 0.21, w: 0.56 }],
  [1, { cx: 0.26, cy: 0.38, w: 0.44 }],
  [2, { cx: 0.74, cy: 0.38, w: 0.44 }],
  [3, { cx: 0.26, cy: 0.56, w: 0.44 }],
  [4, { cx: 0.74, cy: 0.56, w: 0.44 }],
  [6, { cx: 0.50, cy: 0.74, w: 0.48 }],
]);
