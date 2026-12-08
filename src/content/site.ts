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
    cgpa: '8.40',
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
      'Developed a full-stack SCADA-based pipeline intelligence platform using React and FastAPI, integrating XGBoost and Isolation Forest models for fault prediction, anomaly detection, risk analytics, explainability, and interactive industrial pipeline monitoring.',
    ],
    stack: ['React', 'FastAPI', 'XGBoost', 'Isolation Forest'],
  },
  {
    role: 'AI Intern',
    org: 'Prodigal AI (XO Rig)',
    dates: 'January ’26 – April ’26',
    points: [
      'Designed a recommendation engine for custom PC builds using compatibility constraints, performance metrics, and budget optimization using CPU, GPU, Motherboard and RAM datasets.',
    ],
  },
  {
    role: 'Freelance Web Developer',
    org: 'Vision Art India',
    points: [
      'Designed, developed, and deployed a responsive portfolio website using React and Tailwind CSS for an event management company.',
    ],
    stack: ['React', 'Tailwind CSS'],
  },
];

export type Project = {
  name: string;
  tagline: string;
  stack: string[];
  points: string[];
  link?: { label: 'Live' | 'Demo'; href: string };
};
export const projects: Project[] = [
  {
    name: 'TerraVision',
    tagline: 'Full Stack geospatial urban planning platform with AI assistance',
    stack: ['React', 'TypeScript', 'Firebase', 'Gemini API', 'GeoJSON', 'Vite'],
    points: [
      'Engineered data pipelines combining GeoJSON, XML, and CSV datasets to visualize AQI, EV infrastructure, tree cover, solar installations, and population density through interactive dashboards.',
      'Integrated Gemini API to generate contextual sustainability recommendations, green corridor analysis, and AI-powered street transformation workflows with before/after visualizations.',
    ],
    link: { label: 'Live', href: 'https://terra-vision-tan.vercel.app/' },
  },
  {
    name: 'DualCast',
    tagline: 'Real-time AI-powered esports commentary engine',
    stack: ['Python', 'FastAPI', 'WebSockets', 'YOLO', 'ResNet', 'Qwen-2.5-VL', 'ElevenLabs', 'FFmpeg'],
    points: [
      'Engineered low-latency multimodal pipeline (Qwen2.5-VL + YOLO + ResNet) processing live gameplay streams via WebRTC, achieving real-time event understanding at 30 FPS.',
      'Built dual-agent LLM system (Hype + Analyst) with synchronized voice synthesis using ElevenLabs, powered by asynchronous multi-model inference for continuous real-time commentary.',
    ],
    link: { label: 'Demo', href: 'https://www.youtube.com/watch?v=Rx0lrG3UIi0' },
  },
  {
    name: 'NavDrishti',
    tagline: 'AI-Powered Smart Cane for the Visually Impaired',
    stack: ['Python', 'Raspberry Pi', 'YOLOv8', 'FastAPI', 'WebSockets', 'ZeroMQ', 'React Native', 'TTS'],
    points: [
      'Built a real-time edge AI pipeline (YOLO → contextual processing → TTS) on Raspberry Pi 4 with sub-second latency.',
      'Developed an accessibility-first companion app with User/Guardian modes, SOS, live location tracking, surveillance, and a fully TTS-enabled interface for visually impaired users.',
      'Designed a distributed multi-worker inference architecture (ZeroMQ + FastAPI + WebSockets) enabling parallel computer vision under hardware constraints.',
    ],
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Java', 'Python', 'C', 'JavaScript'] },
  { group: 'Frontend & Backend', items: ['React.js', 'Node.js', 'Express.js', 'FastAPI'] },
  { group: 'Databases & Cloud', items: ['MongoDB', 'MySQL', 'Firebase', 'Vercel', 'Render'] },
  { group: 'Developer Tools', items: ['Git', 'GitHub'] },
  { group: 'Core CS', items: ['DSA', 'OOP', 'OS', 'DBMS', 'CN', 'COA', 'REST APIs'] },
];

export const achievements = {
  wins: [
    { title: 'Winner', event: 'DTU Vihaan 9.0 Hackathon', year: '2026' },
    { title: 'Winner, Sponsor Tracks', event: 'HackCBS 9.0' },
    { title: 'Top 5', event: 'InnovateNSUT 2026' },
  ],
  papers: ['Autonomous Driving Systems', 'Linguistic Fingerprinting for Deception Detection'],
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
