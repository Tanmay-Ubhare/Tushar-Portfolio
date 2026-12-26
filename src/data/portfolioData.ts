export type SectionId = 'home' | 'experience' | 'projects' | 'skills' | 'contact';

export interface ViewpointMeta {
  id: SectionId;
  indexLabel: string;
  navLabel: string;
  coords: string;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
}

export const VIEWPOINTS: ViewpointMeta[] = [
  {
    id: 'home',
    indexLabel: '01',
    navLabel: 'Home',
    coords: '19.033° N, 73.030° E',
    cameraPos: [0, 2.25, 11.6],
    cameraTarget: [0, 1.38, 0],
  },
  {
    id: 'experience',
    indexLabel: '02',
    navLabel: 'Experience',
    coords: '19.034° N, 73.031° E',
    cameraPos: [2.8, 2.15, 9.2],
    cameraTarget: [0.4, 1.05, -2.5],
  },
  {
    id: 'projects',
    indexLabel: '03',
    navLabel: 'Projects',
    coords: '19.035° N, 73.032° E',
    cameraPos: [-1.9, 1.7, 7.8],
    cameraTarget: [0.3, 0.8, -3.2],
  },
  {
    id: 'skills',
    indexLabel: '04',
    navLabel: 'Skills',
    coords: '19.035° N, 73.033° E',
    cameraPos: [1.4, 2.45, 9.8],
    cameraTarget: [-0.2, 1.3, -4.0],
  },
  {
    id: 'contact',
    indexLabel: '05',
    navLabel: 'Contact',
    coords: '19.033° N, 73.030° E',
    cameraPos: [3.2, 1.5, 8.2],
    cameraTarget: [2.0, 0.65, 2.1],
  },
];

export interface BeaconNode {
  id: string;
  index: string;
  title: string;
  meta: string;
  targetSection: SectionId;
  experienceTrack?: 'ai' | 'network';
  projectId?: string;
}

export const BEACON_NODES: BeaconNode[] = [
  {
    id: 'ar-eliza',
    index: '01',
    title: 'AR Eliza · On-Prem LLM',
    meta: 'Llama 3 · LayoutLMv3 · SAP ERP Sync',
    targetSection: 'projects',
    projectId: 'ar-eliza',
  },
  {
    id: 'rlfb-ai',
    index: '02',
    title: 'RLFB · Visual Staging AI',
    meta: 'OpenCV · Gemini API · Homography',
    targetSection: 'experience',
    experienceTrack: 'ai',
  },
  {
    id: 'terna-net',
    index: '03',
    title: 'Campus 3-Tier VLANs',
    meta: 'Cisco PT · VLAN 10–50 · NAT & ACLs',
    targetSection: 'experience',
    experienceTrack: 'network',
  },
  {
    id: 'advocate-tool',
    index: '04',
    title: 'Advocate Assistant',
    meta: 'Legal Research · Case Vault · Diary',
    targetSection: 'projects',
    projectId: 'advocate-assistant',
  },
];

export const RESUMES = [
  {
    id: 'ai',
    label: 'AI & Full-Stack Résumé',
    href: '/Tushar_Suryawanshi_AI_SWE_Resume.pdf',
  },
  {
    id: 'network',
    label: 'Networking & Infra Résumé',
    href: '/Tushar_Suryawanshi_Networking_Resume.pdf',
  },
] as const;

export const PROFILE = {
  name: 'Tushar Suryawanshi',
  monogram: 'TS',
  shortName: 'Tushar S.',
  roleSubtitle:
    'Information Technology undergraduate (Terna Engineering College, New Mumbai · B.E. IT, CGPA 8.8) building LLM-powered document pipelines, REST APIs, full-stack applications, and resilient networks.',
  roleSubtitleHi:
    'सूचना प्रौद्योगिकी स्नातक (तेरणा इंजीनियरिंग कॉलेज, नवी मुंबई · B.E. IT, CGPA 8.8) — LLM दस्तावेज़ पाइपलाइन, REST API, फुल-स्टैक ऐप और मजबूत नेटवर्क का निर्माण।',
  phone: '+91 9168010438',
  email: 'tusharsuryawanshi454@gmail.com',
  location: 'Mumbai, MH',
  fullLocation: 'Mumbai, Maharashtra',
  linkedinLabel: 'linkedin.com/in/tushar2006',
  linkedinUrl: 'https://www.linkedin.com/in/tushar2006',
  spotlight: {
    badge: 'CURRENT SPOTLIGHT',
    title: 'AI Product Intern | RLFB Pvt. Ltd.',
    period: 'Jan–Feb 2026',
    summary:
      'Visual staging engine (Python, OpenCV, Gemini API) with homography/vanishing-point alignment, occlusion-aware masking & inpainting.',
    chips: [
      'AR Eliza',
      'Advocate Assistant Tool',
      'FastAPI',
      'Python',
      'Ollama',
      'Docker',
      'SQL',
      'Networks',
    ],
  },
};

export interface ExperienceItem {
  id: string;
  track: 'ai' | 'network';
  role: string;
  badge: string;
  organization: string;
  period: string;
  location: string;
  highlights: string[];
  stack: string[];
  telemetryCode: string;
}

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'rlfb-ai',
    track: 'ai',
    role: 'AI Product Intern (Paid)',
    badge: 'AI & COMPUTER VISION',
    organization: 'RLFB Pvt. Ltd.',
    period: 'Jan. 2026 – Feb. 2026',
    location: 'India',
    telemetryCode: 'CV-HOMOGRAPHY · GEMINI-VISION · INPAINTING',
    highlights: [
      'Engineered an automated visual staging engine using Python, OpenCV, and the Gemini API to project luxury product assets into room scenes with accurate homography and vanishing-point alignment.',
      'Developed occlusion-aware masking and inpainting pipelines to preserve foreground furniture geometry, ambient lighting, and floor shadows, ensuring photorealistic perspective compositing.',
    ],
    stack: ['Python', 'OpenCV', 'Gemini API', 'Homography', 'Inpainting', 'Masking'],
  },
  {
    id: 'terna-network',
    track: 'network',
    role: 'Network Upgradation Intern',
    badge: 'CAMPUS NETWORK PROJECT',
    organization: 'Terna Engineering College',
    period: '2026 (12 weeks)',
    location: 'New Mumbai',
    telemetryCode: '3-TIER CORE/DIST/ACCESS · VLAN 10-50 · CISCO PT',
    highlights: [
      'Studied the existing campus network; prepared a topology diagram identifying core switch, distribution switches, firewall and ISP link.',
      'Audited network devices and built a network asset register; documented IP ranges used in labs, admin and Wi-Fi; noted bottlenecks and outdated devices.',
      'Designed a proposed 3-tier (Core, Distribution, Access) topology with VLAN segmentation (Admin, Staff, Students, Labs, CCTV) and an IP addressing plan.',
      'Built a VLAN lab in Cisco Packet Tracer covering VLAN creation, trunk and access ports, inter-VLAN routing and connectivity testing.',
      'Reviewed existing firewall rules and drafted student vs. staff access-control suggestions; studied NAT, ACLs and basic security policies.',
      'Surveyed Wi-Fi coverage, identified dead zones and suggested access point placement; worked on DHCP scope configuration for VLANs (simulation).',
      'Studied network monitoring (SNMP, bandwidth, logging) and port-security hardening; prepared final documentation: topology diagrams, IP table, VLAN chart and configuration backups.',
    ],
    stack: [
      'Cisco Packet Tracer',
      '3-Tier Topology',
      'VLANs & Trunking',
      'Inter-VLAN Routing',
      'NAT & ACLs',
      'DHCP Scopes',
      'SNMP',
      'Port Security',
    ],
  },
];

export interface VlanPlanRow {
  vlanId: string;
  name: string;
  subnet: string;
  gateway: string;
  policy: string;
}

export const CAMPUS_VLAN_PLAN: VlanPlanRow[] = [
  { vlanId: 'VLAN 10', name: 'Admin', subnet: '10.10.10.0/24', gateway: '10.10.10.1', policy: 'Restricted ACL · Full ERP/Mgmt' },
  { vlanId: 'VLAN 20', name: 'Staff', subnet: '10.10.20.0/24', gateway: '10.10.20.1', policy: 'Faculty Portal + Printer VLAN' },
  { vlanId: 'VLAN 30', name: 'Students', subnet: '10.10.30.0/23', gateway: '10.10.30.1', policy: 'NAT Outbound · Isolated from Admin' },
  { vlanId: 'VLAN 40', name: 'Labs', subnet: '10.10.40.0/23', gateway: '10.10.40.1', policy: 'Port Security + DHCP Snooping' },
  { vlanId: 'VLAN 50', name: 'CCTV', subnet: '10.10.50.0/24', gateway: '10.10.50.1', policy: 'NVR Only · Zero Internet Egress' },
];

export interface ProjectItem {
  id: string;
  title: string;
  sponsor: string;
  period: string;
  tagline: string;
  summary: string;
  highlights: string[];
  stack: string[];
  metrics: { label: string; value: string }[];
  architecture: {
    overview: string;
    nodes: { stage: string; component: string; detail: string }[];
    guarantees: string[];
    cliSnippet: string;
  };
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'ar-eliza',
    title: 'AR Eliza',
    sponsor: 'Sponsored by Innovality IT Pvt. Ltd.',
    period: 'Sep. 2025 – Dec. 2025',
    tagline: 'Zero-Cloud-Exposure Financial & Invoice Automation Engine',
    summary:
      'On-premises financial automation engine combining Local LLMs (Llama 3 via Ollama) with LayoutLMv3/EasyOCR for private, schema-verified invoice extraction and real-time SAP ERP ledger synchronization.',
    highlights: [
      'Engineered an on-premises financial automation engine using Local LLMs (Llama 3 via Ollama) and LayoutLMv3/EasyOCR for multi-format invoice extraction, ensuring 100% data privacy with zero external cloud API exposure.',
      'Architected an automated event-driven ingestion pipeline to monitor enterprise mailboxes, process incoming invoices, and validate transactional records against internal schemas using Pydantic.',
      'Built direct SAP ERP integration to synchronize validated ledger entries and payment records in real time.',
    ],
    stack: ['Python', 'Llama 3 (Ollama)', 'LayoutLMv3', 'EasyOCR', 'FastAPI', 'Pydantic', 'SAP ERP', 'Docker'],
    metrics: [
      { label: 'Cloud Exposure', value: '0% (On-Prem)' },
      { label: 'Validation', value: 'Strict Pydantic' },
      { label: 'ERP Sync', value: 'Real-Time SAP' },
    ],
    architecture: {
      overview:
        'Air-gapped document intelligence pipeline: IMAP/Exchange mailbox watcher triggers layout-aware OCR, passes structured regions to local Llama 3 via Ollama, enforces deterministic Pydantic schema verification, and dispatches idempotent ledger posts to SAP ERP.',
      nodes: [
        {
          stage: '01 · INGEST',
          component: 'Event-Driven Mailbox Listener',
          detail: 'Monitors enterprise mailboxes for PDF/PNG multi-format invoices and queues jobs deterministically.',
        },
        {
          stage: '02 · PARSE',
          component: 'LayoutLMv3 + EasyOCR',
          detail: 'Extracts spatial bounding boxes, line-item tables, GST/tax fields, and vendor headers.',
        },
        {
          stage: '03 · REASON',
          component: 'Local Llama 3 (Ollama)',
          detail: 'Normalizes unstructured fields on-premises with zero outbound internet or third-party LLM calls.',
        },
        {
          stage: '04 · VERIFY',
          component: 'Pydantic Schema Guard',
          detail: 'Checks arithmetic totals, currency codes, PO references, and duplicate invoice hashes before commit.',
        },
        {
          stage: '05 · SYNC',
          component: 'SAP ERP Connector',
          detail: 'Pushes validated ledger entries and payment records in real time with audit trail logging.',
        },
      ],
      guarantees: [
        '100% on-premises inference via Ollama — zero external API telemetry',
        'Deterministic arithmetic & schema cross-checks prior to ERP commit',
        'Containerized deployment ready for enterprise internal VLANs',
      ],
      cliSnippet: `$ ollama run llama3:8b-instruct-q4_K_M\n$ uvicorn ar_eliza.worker:app --host 10.10.10.24 --port 8443\n[VERIFY] Invoice #INV-2025-8841 -> Pydantic OK -> SAP Ledger Synced (42ms)`,
    },
  },
  {
    id: 'advocate-assistant',
    title: 'Advocate Assistant Tool',
    sponsor: 'Just Chambers Lawyer Firm',
    period: 'Jan. 2025 – Apr. 2025',
    tagline: 'Legal Research, Drafting & Hearing Docket Management Platform',
    summary:
      'End-to-end legal practice workspace empowering advocates with smart research and drafting workflows, unified case & party registries, hearing schedule tracking, and calendar-synced task diaries.',
    highlights: [
      'Developed a smart legal assistant that helps advocates with research, creates legal documents, and keeps track of hearing schedules.',
      'Built a case management system to organize court details, party information, and hearing history in one place.',
      'Designed an advocate diary and user dashboard for easier task assignment, case tracking, calendar syncing, and document access.',
    ],
    stack: ['Python', 'FastAPI', 'React.js', 'SQLite / SQL', 'REST APIs', 'Document Automation', 'Calendar Sync'],
    metrics: [
      { label: 'Client', value: 'Just Chambers' },
      { label: 'Modules', value: 'Drafting + Docket' },
      { label: 'Timeline', value: '4 Months' },
    ],
    architecture: {
      overview:
        'Modular legal operations platform linking an LLM-assisted research & template drafting engine with a relational case registry, role-based advocate diary, and bi-directional hearing calendar alerts.',
      nodes: [
        {
          stage: '01 · RESEARCH & DRAFT',
          component: 'Smart Legal Assistant',
          detail: 'Synthesizes case precedents and generates structured petitions, notices, and chamber briefs.',
        },
        {
          stage: '02 · CASE VAULT',
          component: 'Relational Case & Party Store',
          detail: 'Centralizes court benches, CNR/docket IDs, opposing counsel details, and chronological hearing logs.',
        },
        {
          stage: '03 · WORKFLOW',
          component: 'Advocate Diary & Task Engine',
          detail: 'Assigns junior/senior counsel tasks with deadline reminders and document version access.',
        },
        {
          stage: '04 · SYNC',
          component: 'Hearing Calendar Bridge',
          detail: 'Synchronizes cause-list dates and adjournments directly into chamber calendars.',
        },
      ],
      guarantees: [
        'Single source of truth for court details, party metadata, and hearing history',
        'Rapid document assembly from chamber-approved legal templates',
        'Clear task delegation across advocates and clerks',
      ],
      cliSnippet: `GET /api/v1/cases?court=BombayHC&upcoming_days=7\n200 OK · 14 active matters · next hearing: 2025-04-18 10:30 IST\n[DIARY] Synced 6 hearing reminders & 3 draft filings`,
    },
  },
];

export type SkillCategory = 'all' | 'languages' | 'frameworks' | 'devops' | 'networking' | 'core';

export interface SkillGroup {
  category: Exclude<SkillCategory, 'all'>;
  title: string;
  subtitle: string;
  items: string[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'languages',
    title: 'Languages',
    subtitle: 'Systems, backend, web & relational querying',
    items: ['Python', 'C++', 'Java', 'HTML5', 'CSS3', 'SQL'],
  },
  {
    category: 'frameworks',
    title: 'Frameworks & Libraries',
    subtitle: 'APIs, full-stack UI & ML/vision pipelines',
    items: [
      'FastAPI',
      'Flask',
      'React.js',
      'Next.js',
      'Node.js',
      'Scikit-learn',
      'NumPy',
      'Pandas',
      'Matplotlib',
    ],
  },
  {
    category: 'devops',
    title: 'Databases, DevOps & Labs',
    subtitle: 'Containers, automated testing, CI/CD & simulation',
    items: [
      'SQLite',
      'Git',
      'GitHub',
      'Docker',
      'Linux',
      'Vercel',
      'Pytest',
      'GitHub Actions (CI/CD)',
      'Cisco Packet Tracer',
    ],
  },
  {
    category: 'networking',
    title: 'Networking & Infrastructure',
    subtitle: 'Campus architecture, segmentation & diagnostics',
    items: [
      'OSI & TCP/IP',
      'IPv4 Addressing & Subnetting',
      'LAN / WAN / WLAN',
      'TCP / UDP',
      'DNS & DHCP',
      'NAT & ACLs',
      'VLANs & Trunking',
      'Inter-VLAN Routing',
      'STP Basics',
      'Routing & Firewall Basics',
      'ping / traceroute / nslookup / netstat',
    ],
  },
  {
    category: 'core',
    title: 'Core Computer Science',
    subtitle: 'Algorithmic and systems foundations',
    items: [
      'Data Structures & Algorithms (DSA)',
      'Object-Oriented Programming (OOP)',
      'Operating Systems (OS)',
      'Computer Networks (CN)',
    ],
  },
];

export const CERTIFICATIONS = [
  {
    title: '100 Days of Code: Complete Python Pro Bootcamp',
    issuer: 'Udemy',
    highlight: 'Comprehensive Python Engineering',
  },
  {
    title: 'Certified C++ Programming Professional',
    issuer: 'Maharashtra Knowledge Corporation Limited (MKCL)',
    highlight: '89% Distinction Score',
  },
];

export const EDUCATION = [
  {
    institution: 'Terna Engineering College, New Mumbai',
    degree: 'Bachelor of Engineering (B.E.) in Information Technology',
    period: 'Expected 2027',
    score: 'CGPA: 8.8',
    primary: true,
  },
  {
    institution: 'Class XII (HSC – PCMB)',
    degree: 'Higher Secondary Certificate',
    period: 'Completed',
    score: '67.90%',
    primary: false,
  },
  {
    institution: 'Class X (SSC)',
    degree: 'Secondary School Certificate',
    period: 'Completed',
    score: '84.60%',
    primary: false,
  },
];
