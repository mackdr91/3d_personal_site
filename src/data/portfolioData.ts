/**
 * Author: Domonick Mack
 * Date: 2026-12-23
 * Description: Static portfolio content: camera waypoints, drawings, curated repos, resume milestones, skills and contact profile.
 */

import {
  CameraWaypoint,
  ContactProfile,
  DigitalDrawing,
  GitHubRepoItem,
  ResumeMilestone,
  SkillCluster,
} from '../types/portfolio';

export const CONTACT_PROFILE: ContactProfile = {
  artistName: 'Domonick Mack',
  tagline: 'Navy Veteran · Datacenter Technician L2 · System Administrator · Network Engineer',
  location: 'Summerville, South Carolina, United States',
  email: 'domonick.r.mack@gmail.com',
  githubUsername: 'mackdr91',
  githubUrl: 'https://github.com/mackdr91',
  linkedinUrl: 'https://www.linkedin.com/in/domonick-mack',
  artstationUrl: 'https://mackdr91.github.io/personalSite/',
  instagramHandle: '@mackdr91',
  availability: '10+ Years in IT · Datacenter L2, SysAdmin, Network Engineering & Full-Stack AI Dev',
};

export const CAMERA_WAYPOINTS: Record<string, CameraWaypoint> = {
  overview: {
    id: 'overview',
    label: 'Studio Overview',
    subtitle: 'Full 3D Loft Perspective',
    position: [0, 5.4, 9.2],
    target: [0, 2.2, -1.5],
    fitWidth: 15,
  },
  drawings: {
    id: 'drawings',
    label: 'Digital Drawings',
    subtitle: 'North Gallery Wall & Easel',
    position: [0, 3.2, 1.8],
    target: [0, 2.9, -7.8],
    // Spans all three north-wall frames (outer edges at x = ±6.9) plus margin.
    fitWidth: 14.4,
  },
  projects: {
    id: 'projects',
    label: 'GitHub Lab',
    subtitle: 'East Wall — Code & Systems',
    position: [0.8, 2.85, 0],
    target: [8.8, 2.7, 0],
  },
  resume: {
    id: 'resume',
    label: 'Resume Wall',
    subtitle: 'West Wall — Retrospective',
    position: [-1.2, 2.9, 0],
    target: [-8.8, 2.9, 0],
  },
  contact: {
    id: 'contact',
    label: 'Contact Lounge',
    subtitle: 'South Atelier Desk & Guestbook',
    position: [3.2, 2.25, 3.0],
    target: [5.4, 1.45, 5.6],
  },
};

export const DIGITAL_DRAWINGS: DigitalDrawing[] = [
  {
    id: 'drawing-1',
    title: 'Solstice Over Glass Harbor',
    subtitle: 'Architectural Light Study IV',
    medium: 'Procreate & Custom GLSL Brush Engine',
    year: '2026',
    dimensions: '4800 × 6000 px',
    description:
      'An exploration of warm amber sunlight refracting through brutalist concrete arches and coastal mist. Painted with layered atmospheric glazing and textured palette knives.',
    palette: ['#E85D04', '#FAA307', '#1D3557', '#F4F1DE'],
    motif: 'solstice',
    aspect: [2.3, 2.9],
    position: [-5.6, 3.05, -7.78],
  },
  {
    id: 'drawing-2',
    title: 'Echoes of the Silent Conservatory',
    subtitle: 'Centerpiece Digital Canvas',
    medium: 'Digital Oil & Vector Ink on Canvas',
    year: '2026',
    dimensions: '7200 × 5400 px',
    description:
      'Bioluminescent flora intertwined with oxidized brass astrolabes inside a sunken glass conservatory. Balances geometric precision with organic brushstroke spontaneity.',
    palette: ['#2A9D8F', '#E9C46A', '#264653', '#F4A261'],
    motif: 'cyber-botanical',
    aspect: [3.5, 2.65],
    position: [0, 3.15, -7.78],
  },
  {
    id: 'drawing-3',
    title: 'Metropolis in Isometric Reverie',
    subtitle: 'Concept Illustration Series',
    medium: 'Clip Studio Paint & Blender Grease Pencil',
    year: '2025',
    dimensions: '4800 × 6000 px',
    description:
      'A multi-level vertical courtyard city drawn with intricate ink linework and washed in dusk terracotta and cerulean tones.',
    palette: ['#E76F51', '#457B9D', '#1D1E2C', '#F1FAEE'],
    motif: 'architectural-dream',
    aspect: [2.3, 2.9],
    position: [5.6, 3.05, -7.78],
  },
  {
    id: 'drawing-4',
    title: 'Nocturne in Cobalt & Gold Leaf',
    subtitle: 'Studio Easel Featured Study',
    medium: 'Procreate Impasto Study',
    year: '2026',
    dimensions: '4000 × 5000 px',
    description:
      'Displayed on the studio oak easel: a portrait of nocturnal tidal currents illuminated by gilded constellation lines.',
    palette: ['#14213D', '#FCA311', '#E5E5E5', '#4CC9F0'],
    motif: 'nocturne-tide',
    aspect: [1.55, 1.95],
    position: [-2.65, 1.92, -5.5],
    featuredOnEasel: true,
  },
];

export const CURATED_GITHUB_REPOS: GitHubRepoItem[] = [
  {
    id: 'repo-1',
    name: '3d-atelier-portfolio',
    description:
      'Interactive 3D personal art gallery and engineering studio built with React Three Fiber, procedural canvas shaders, and physical skylight illumination.',
    language: 'TypeScript',
    languageColor: '#3178c6',
    stars: 48,
    forks: 9,
    url: 'https://github.com/r3il1re',
    homepage: 'https://github.com/r3il1re',
    topics: ['threejs', 'react-three-fiber', 'webgl', 'creative-coding'],
    updatedAt: '2026-10',
    architectureNote: 'Custom damped camera rig + procedural PBR canvas textures at 60fps.',
  },
  {
    id: 'repo-2',
    name: 'flutter-atelier-mobile',
    description:
      'Feature-first Flutter mobile suite using Provider state management, Firebase Auth/FCM, and a Django REST + MongoDB backend API.',
    language: 'Dart',
    languageColor: '#00B4AB',
    stars: 64,
    forks: 14,
    url: 'https://github.com/r3il1re',
    topics: ['flutter', 'provider', 'firebase', 'clean-architecture'],
    updatedAt: '2026-09',
    architectureNote: 'Granular Consumer/select rebuild optimization with strict null safety.',
  },
  {
    id: 'repo-3',
    name: 'django-mongo-art-engine',
    description:
      'High-throughput Django REST Framework service connected to MongoDB for curating digital art metadata, asset pipelines, and real-time analytics.',
    language: 'Python',
    languageColor: '#3572A5',
    stars: 52,
    forks: 11,
    url: 'https://github.com/r3il1re',
    topics: ['django-rest-framework', 'mongodb', 'python', 'rest-api'],
    updatedAt: '2026-08',
    architectureNote: 'PEP 8 typed serializers, custom aggregation pipelines, and JWT/Firebase auth.',
  },
  {
    id: 'repo-4',
    name: 'neural-brush-synthesizer',
    description:
      'Experimental procedural stroke and pigment mixing playground for digital illustrators using WebGL2 compute passes.',
    language: 'GLSL',
    languageColor: '#da5b0b',
    stars: 39,
    forks: 6,
    url: 'https://github.com/r3il1re',
    topics: ['glsl', 'shaders', 'digital-painting', 'generative-art'],
    updatedAt: '2026-07',
    architectureNote: 'Kubelka-Munk pigment reflectance approximation in real-time fragment shaders.',
  },
  {
    id: 'repo-5',
    name: 'cloud-sketch-sync',
    description:
      'Cross-device canvas layering and version control tool with instant delta snapshots and conflict-free layer merging.',
    language: 'TypeScript',
    languageColor: '#3178c6',
    stars: 31,
    forks: 5,
    url: 'https://github.com/r3il1re',
    topics: ['crdt', 'canvas-api', 'typescript', 'cloud-storage'],
    updatedAt: '2026-05',
    architectureNote: 'Binary tile diffing for multi-hundred-megabyte illustration files.',
  },
  {
    id: 'repo-6',
    name: 'chromatic-palette-cli',
    description:
      'Command-line color harmony analyzer that extracts perceptual OKLCH palettes and contrast ratios from digital paintings.',
    language: 'Python',
    languageColor: '#3572A5',
    stars: 27,
    forks: 4,
    url: 'https://github.com/r3il1re',
    topics: ['color-science', 'oklch', 'cli', 'design-systems'],
    updatedAt: '2026-04',
    architectureNote: 'Zero-dependency k-means clustering in perceptual OKLab space.',
  },
];

export const RESUME_MILESTONES: ResumeMilestone[] = [
  {
    id: 'res-google',
    category: 'experience',
    role: 'Datacenter Technician L2',
    organization: 'Google',
    period: '2025 — PRESENT',
    location: 'Summerville, SC',
    highlights: [
      'Deploy and operate datacenter infrastructure across machine learning platforms & network architecture.',
      'Diagnose, repair, and conduct preventative maintenance on high-density servers, automation, and robotics.',
      'Enforce data security compliance and media sanitization according to Google standards.',
    ],
    accentColor: '#4285F4',
  },
  {
    id: 'res-penske',
    category: 'experience',
    role: 'L3 System Administrator / Network Engineer',
    organization: 'Penske Truck Leasing',
    period: '2022 — 2024',
    location: 'Cleveland, OH',
    highlights: [
      'Delivered 24/7 infrastructure & desktop support to 150+ locations in the US & Canada.',
      'Conducted 50+ Wi-Fi site surveys and implemented tailored warehouse wireless solutions.',
      'Managed Cisco/Aruba switches and deployed Palo Alto firewalls with least-privilege security.',
    ],
    accentColor: '#D97706',
  },
  {
    id: 'res-navy',
    category: 'experience',
    role: 'Systems Administrator / IT Operations Supervisor',
    organization: 'US Navy (Navy Veteran)',
    period: '2016 — 2022',
    location: 'Global (Dubai, Bahrain, Kuwait, VA)',
    highlights: [
      'Supervised 24/7 IT operations, patch management, and maintenance for 100+ secure workstations.',
      'Provisioned 10+ critical network systems across Windows & Linux environments.',
      'Led comprehensive military cybersecurity trainings and Navy security compliance audits.',
    ],
    accentColor: '#1E3A8A',
  },
  {
    id: 'res-cs-grocers',
    category: 'experience',
    role: 'Retail Technology Technician',
    organization: 'C&S Wholesale Grocers',
    period: '2024 — 2025',
    location: 'United States',
    highlights: [
      'Supported retail technology suites, point-of-sale (POS) systems, and store network infrastructure.',
      'Conducted hardware/software installations, upgrades, and on-site/remote emergency troubleshooting.',
    ],
    accentColor: '#059669',
  },
  {
    id: 'res-education',
    category: 'education',
    role: 'Cybersecurity & Computer Information Sciences',
    organization: 'ECPI University / NexGenT / Univ of South Carolina',
    period: '2010 — 2025',
    location: 'Higher Education & Certifications',
    highlights: [
      'ECPI University: Computer & Information Science, Cyber & Information Security Track (2021–2023).',
      'NexGenT: Fullstack Network Engineer Associate (2025).',
      'University of South Carolina: Computer & Information Systems Security / Assurance.',
    ],
    accentColor: '#7C3AED',
  },
];

export const SKILL_CLUSTERS: SkillCluster[] = [
  {
    category: 'Systems & Virtualization',
    items: [
      'Windows Server (2016-2022)',
      'Ubuntu / Fedora / Rocky Linux',
      'VMware vSphere / ESXi',
      'Hyper-V / VirtualBox',
      'Veeam Backup & Recovery',
    ],
  },
  {
    category: 'Networking & Hardware',
    items: [
      'Cisco & Aruba Switching/Routing',
      'Ekahau WLAN Surveying',
      'LAN/WAN/WLAN & SD-WAN',
      'Wireshark / SolarWinds',
      'Datacenter Server Racks & Robotics',
    ],
  },
  {
    category: 'Cybersecurity & Cloud',
    items: [
      'Palo Alto & PFsense Firewalls',
      'SIEMs: Wazuh, Splunk, ELK',
      'AWS (VPC, EC2, Cloud Practitioner)',
      'Azure Fundamentals',
      'NIST CSF, CIA Triad, ISO 27001',
    ],
  },
  {
    category: 'Scripting & AI Web Dev',
    items: [
      'Python (Certified Entry-Level)',
      'Powershell & Bash',
      'DevSecOps (Snyk, SonarQube, GitLab)',
      'Django / REST APIs',
      'AI Agent & Full-Stack Web Dev',
    ],
  },
  {
    category: 'Industry Certifications',
    items: [
      'CompTIA Linux+',
      'CompTIA Security+',
      'CompTIA Network+',
      'AWS Certified Cloud Practitioner',
      'Python Certified Entry-Level Programmer',
      'Microsoft Certified: Azure Fundamentals',
      'Google IT Support Specialist',
    ],
  },
];
