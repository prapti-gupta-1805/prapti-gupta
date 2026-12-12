/**
 * Single source of truth for copy and links.
 * Anything containing "TODO" is a placeholder: in dev it renders with a dashed TODO badge.
 * Do not invent facts here — only supplied information.
 */

export const site = {
  name: { first: 'PRAPTI', last: 'GUPTA', full: 'Prapti Gupta', devanagari: 'प्राप्ति गुप्ता' },
  /** hero headline — swap freely, each entry is one line */
  headline: ['BUILT', 'DIFFERENT.'],
  disciplines: ['Software Engineering', 'AI', 'ML'],
  intro:
    'Third-year B.Tech Computer Science student specialising in AI, building software products and experimenting with intelligent systems.',
  location: { label: 'Delhi, India', short: 'DEL', coords: '28.61°N 77.21°E', tz: 'Asia/Kolkata' },
  education: {
    school: 'USICT, GGSIPU',
    degree: 'B.Tech CSE (AI)',
    /** the same degree split for display: base programme + specialisation */
    programme: 'B.Tech CSE',
    specialisation: 'AI',
    year: '3rd year',
    place: 'Delhi, India',
    cgpa: '8.32',
    graduation: '2028',
  },
  links: {
    github: 'https://github.com/prapti-gupta-1805',
    linkedin: 'https://www.linkedin.com/in/prapti-gupta/',
    leetcode: 'https://leetcode.com/u/prapti18056/',
    /** handles exactly as printed on the resume */
    handles: { linkedin: 'prapti-gupta', github: 'prapti-gupta-1805', leetcode: 'prapti18056' },
    instagram: 'https://www.instagram.com/prapti._.gupta/',
    email: 'prapti18056@gmail.com',
    resume: '/resume.pdf',
  },
  volume: 'VOL. 01 — PORTFOLIO — 2026',
} as const;

/* ── Everything below is taken verbatim from the resume (resume.pdf). ── */

export type Experience = { role: string; org: string; dates?: string; points: string[]; stack?: string[] };
export const experience: Experience[] = [
  {
    role: 'Summer Intern',
    org: 'GAIL (India) Ltd.',
    dates: 'June ’26 – August ’26',
    points: [
      'Developed a full-stack SCADA-based pipeline intelligence platform using React and FastAPI for interactive monitoring of 30+ industrial pipeline segments.',
      'Trained XGBoost and Isolation Forest models on 1.5M+ sensor readings for fault prediction (0.89 F1) and anomaly detection, reducing false alerts by 7.6%.',
      'Integrated risk analytics and model explainability into the platform’s monitoring dashboards.',
    ],
    stack: ['React', 'FastAPI', 'XGBoost', 'Isolation Forest'],
  },
  {
    role: 'AI Intern',
    org: 'Prodigal AI (XO Rig)',
    dates: 'January ’26 – April ’26',
    points: [
      'Designed a recommendation engine for custom PC builds using compatibility constraints, performance metrics, and budget optimization over 2,500+ CPU, GPU, Motherboard and RAM SKUs, responding in <300 ms.',
    ],
  },
  {
    role: 'Freelance Web Developer',
    org: 'Vision Art India',
    dates: 'January ’26',
    points: [
      'Designed, developed, and deployed a responsive portfolio website using React and Tailwind CSS for an event management company.',
    ],
    stack: ['React', 'Tailwind CSS'],
  },
];

export type Project = {
  name: string;
  tagline: string;
  /** hackathon placement, as printed next to the project on the resume */
  award?: string;
  stack: string[];
  points: string[];
  link?: { label: 'Live' | 'Demo'; href: string };
};
export const projects: Project[] = [
  {
    name: 'DualCast',
    tagline: 'Real-time AI esports commentary engine',
    award: 'Winner, DTU Vihaan 9.0 & HackCBS 9.0',
    stack: ['Python', 'FastAPI', 'WebSockets', 'YOLO', 'ResNet', 'Qwen2.5-VL', 'ElevenLabs', 'FFmpeg'],
    points: [
      'Engineered a low-latency multimodal pipeline (Qwen2.5-VL + YOLO + ResNet) processing live gameplay streams via WebRTC, achieving real-time event understanding at 30 FPS.',
      'Built a dual-agent LLM system (Hype + Analyst) with synchronized voice synthesis using ElevenLabs, powered by asynchronous multi-model inference for continuous real-time commentary at ~1.2 s end-to-end latency.',
    ],
    link: { label: 'Demo', href: 'https://www.youtube.com/watch?v=Rx0lrG3UIi0' },
  },
  {
    name: 'NavDrishti',
    tagline: 'AI-Powered Smart Cane for the Visually Impaired',
    stack: ['Python', 'Raspberry Pi', 'YOLOv8', 'FastAPI', 'WebSockets', 'ZeroMQ', 'React Native', 'TTS'],
    points: [
      'Built a real-time edge AI pipeline (YOLO → context → TTS) on Raspberry Pi 4 at ~700 ms latency, 12 FPS.',
      'Developed an accessibility-first companion app with User/Guardian modes, SOS, live location tracking, surveillance, and a fully voice-driven interface.',
      'Designed a distributed multi-worker inference architecture (ZeroMQ + FastAPI + WebSockets) enabling parallel computer vision under hardware constraints, improving throughput 2.4× over a single-process baseline.',
    ],
  },
  {
    name: 'TerraVision',
    tagline: 'Full-stack geospatial urban planning platform with AI',
    award: 'Top 5, InnovateNSUT 2026',
    stack: ['React', 'TypeScript', 'Firebase', 'Gemini API', 'GeoJSON', 'Vite'],
    points: [
      'Engineered data pipelines combining GeoJSON, XML, and CSV datasets from 8+ sources (40K+ geo-features) to visualize AQI, EV infrastructure, tree cover, solar installations, and population density through interactive dashboards.',
      'Integrated Gemini API to generate contextual sustainability recommendations, green corridor analysis, and AI-powered street transformation workflows with before/after visualizations across 250+ city wards.',
    ],
    link: { label: 'Live', href: 'https://terra-vision-tan.vercel.app/' },
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'Java', 'JavaScript', 'TypeScript', 'C'] },
  { group: 'ML & Computer Vision', items: ['PyTorch', 'Scikit-learn', 'YOLOv8', 'ResNet', 'OCR (Tesseract)'] },
  { group: 'NLP & Generative AI', items: ['LLMs (Gemini API)', 'Qwen2.5-VL', 'DistilBERT', 'TTS/STT (ElevenLabs)'] },
  { group: 'Backend', items: ['FastAPI', 'Node.js', 'Express.js', 'REST APIs'] },
  { group: 'Frontend', items: ['React.js', 'HTML', 'CSS', 'Tailwind CSS'] },
  { group: 'App Development', items: ['React Native', 'Expo'] },
  { group: 'Databases', items: ['MongoDB', 'MySQL', 'Firebase', 'Supabase'] },
  { group: 'Cloud & DevOps', items: ['Docker', 'CI/CD (GitHub Actions)', 'Vercel', 'Render', 'Git', 'GitHub'] },
  { group: 'Core CS', items: ['DSA', 'OOP', 'OS', 'DBMS', 'CN', 'COA', 'Compiler Design'] },
];

export const achievements = {
  wins: [
    { title: 'Winner', event: 'DTU Vihaan 9.0 Hackathon', year: '2026' },
    { title: 'Winner, IOMETE & Yugabyte Sponsor Tracks', event: 'HackCBS 9.0' },
    { title: 'Top 5', event: 'InnovateNSUT 2026' },
    { title: 'Top 10', event: 'InnovateNSUT 2025' },
  ],
};

export const sections = [
  { id: 'about', label: 'About', hi: 'परिचय' },
  { id: 'work', label: 'Work', hi: 'काम' },
  { id: 'experience', label: 'Experience', hi: 'अनुभव' },
  { id: 'stack', label: 'Stack', hi: 'औज़ार' },
  { id: 'contact', label: 'Contact', hi: 'संपर्क' },
] as const;

export type SectionId = (typeof sections)[number]['id'];

export const isPlaceholder = (v: string) => v.includes('TODO');
