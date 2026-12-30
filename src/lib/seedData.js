// Shared initial seed content matching Shourya Maheshwari's real details (no certificates section, no agency services).
export const ADMIN_EMAIL = 'shouryamaheshwari14@gmail.com';
export const PERSONAL_SPACE_URL = 'https://shourya-online.vercel.app/';

export const DEFAULT_THEME = {
  teal: '#078C9B',
  navy: '#101B32',
  bg: '#EDF7FA',
  green: '#16C878',
};

export const DEFAULT_PROFILE = {
  name: 'Shourya Maheshwari',
  shortName: 'Shourya M.',
  monogram: 'SM',
  logoUrl: '',
  subtitle: 'B.Tech CSE · Invertis Univ.',
  role: 'Aspiring Software Engineer',
  semester: '1st Year · 2nd Semester',
  location: 'Bareilly, UP, India',
  university: 'Invertis University',
  tagline: "The nights just aren't tandoori anymore.",
  intro:
    "Hi, I'm Shourya — a fresher B.Tech CSE student at Invertis University learning Java (DSA) and building practical web apps with HTML, CSS, JavaScript, React, and Firebase.",
  bio: "I'm Shourya Maheshwari, a Computer Science Engineering student at Invertis University. I'm a curious, creative, and dedicated individual who loves learning new things, exploring technology, and continuously improving my skills. I believe in creativity, consistency, and personal growth.\n\nRight now I'm in my 1st year (2nd semester), focusing on Java (DSA) fundamentals and building small, real web apps that solve everyday problems. I enjoy pairing prompt writing and vibe coding with actually reading, debugging, and understanding the code I ship.",
  portraitUrl: '/shourya-portrait.jpg',
  resumeUrl: '/Shourya_Maheshwari_Resume.pdf',
  email: 'shouryamaheshwari14@gmail.com',
  phone: '+91 92589 76920',
  whatsapp: '919258976920',
  socials: [
    {
      id: 'github',
      label: 'GitHub',
      handle: 'shouryaguptaaaa',
      href: 'https://github.com/shouryaguptaaaa',
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'shourya-maheshwari',
      href: 'https://www.linkedin.com/in/shourya-maheshwari-4471b742b?utm_source=share_via&utm_content=profile&utm_medium=member_android',
    },
    {
      id: 'x',
      label: 'X',
      handle: '@eng_shourya',
      href: 'https://x.com/eng_shourya',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      handle: '@shouryagupta.aaa',
      href: 'https://www.instagram.com/shouryagupta.aaa?hvrq=NWI0c29mYjZnbno5',
    },
  ],
};

export const DEFAULT_SKILLS = [
  {
    id: 'languages',
    category: 'Programming',
    items: ['Java (DSA)', 'JavaScript', 'Python (Basic)', 'C# (Basic)'],
    order: 1,
  },
  {
    id: 'frontend',
    category: 'Web Development',
    items: ['HTML', 'CSS', 'JavaScript', 'React', 'Vite'],
    order: 2,
  },
  {
    id: 'backend',
    category: 'Backend & Tools',
    items: ['Firebase', 'Cloud Firestore', 'MongoDB', 'VS Code', 'Git', 'GitHub', 'Vercel', 'Render'],
    order: 3,
  },
  {
    id: 'ai',
    category: 'AI Workflow',
    items: ['Prompt Writing', 'Vibe Coding'],
    order: 4,
  },
];

export const DEFAULT_PROJECTS = [
  {
    id: 'bazaarbook',
    title: 'BazaarBook',
    subtitle: 'Digital Dukaan — Har Dukaan Ka, Apna Hisab.',
    category: 'Web App',
    year: '2026',
    summary:
      'A responsive shop-management web app built for everyday Indian businesses to track daily billing, customer udhar, inventory, and cashflow without paper registers.',
    highlights: [
      'Smart billing with stock lookup or manual items, discounts, balance tracking, and printable A4 invoices.',
      'Digital bahi khata for customer-wise balances, udhar entries, and payment history.',
      'Inventory tracking, income/expense logs, summary reports, and CSV export.',
      'Email/password and Google login plus a Cloud Function for bcrypt mobile + password auth.',
    ],
    stack: ['HTML', 'CSS', 'JavaScript', 'Firebase Auth', 'Firestore', 'Cloud Functions', 'Vercel'],
    imageUrl: '/bazaarbook-preview.png',
    displayUrl: 'bazaarbook-xi.vercel.app',
    liveUrl: 'https://bazaarbook-xi.vercel.app/',
    repoUrl: 'https://github.com/shouryaguptaaaa/BazaarBook',
    noteWhy:
      'Small shopkeepers still keep daily bills and udhar in paper notebooks. I wanted to build a straightforward web app that works smoothly on phones as well as laptops.',
    noteArchitecture:
      'Plain HTML, CSS, and JavaScript frontend backed by per-user Firestore collections and security rules. Phone + password login runs through a server-side Firebase Cloud Function using bcrypt hashes and custom tokens.',
    noteNext:
      'Adding GST/tax options, rate limiting with App Check, and a safer password reset flow before real-world shop rollouts.',
    featured: true,
    order: 1,
  },
  {
    id: 'lifeos',
    title: 'LifeOS',
    subtitle: 'Your Space. Your Pace.',
    category: 'React + Firebase',
    year: '2026',
    summary:
      'A calm personal workspace that brings tasks, habits, goals, notes, calendar schedules, mood check-ins, and personal finance tracking into one quiet interface.',
    highlights: [
      'My Day overview combining open tasks, active goals, daily habits, and latest mood in one screen.',
      'Dedicated views for projects, calendar, notes, finance entries, Chart.js analytics, and water logs.',
      'Per-user private Firestore data under /users/{uid} with Email/Password and Google sign-in.',
      'Light and dark modes with a clearly labelled demo workspace when Firebase keys are absent.',
    ],
    stack: ['React', 'Vite', 'Firebase Auth', 'Firestore', 'Chart.js', 'Lucide Icons', 'Vercel'],
    imageUrl: '/lifeos-preview.png',
    displayUrl: 'life-os-roan-five-18.vercel.app',
    liveUrl: 'https://life-os-roan-five-18.vercel.app/',
    repoUrl: 'https://github.com/shouryaguptaaaa/LifeOS',
    noteWhy:
      'Tracking college routines, Java practice hours, and daily habits across four separate apps felt noisy. I built LifeOS to keep everything calm in one place.',
    noteArchitecture:
      'Built with React 18, Vite, Chart.js, and Firebase Auth + Firestore with strict UID-scoped security rules. Includes a sample-data demo mode so anyone can explore the interface first.',
    noteNext:
      'Keyboard shortcuts for quick task entry, weekly reflection summaries, and tighter mobile check-in polish.',
    featured: true,
    order: 2,
  },
  {
    id: 'aiori-3-hackathon',
    title: 'AIORI 3 Hackathon — Team Hackgen',
    subtitle: 'Level 2 · 6G & Future Networks (PS-016)',
    category: 'Hackathon',
    year: '2026',
    summary:
      'Participated as Team Leader & Developer for Team Hackgen (Invertis University) in Level 2 of the AIORI 3 Hackathon — supported by MeitY, NIXI, and the APNIC Foundation, in collaboration with ISEA.',
    highlights: [
      'Led Team Hackgen (Invertis University) through the Level 2 online evaluation phase.',
      'Annual skill-building initiative by AIORI (Advanced Internet Operations Research in India).',
      'Supported by MeitY, NIXI & APNIC Foundation in collaboration with ISEA Initiative.',
    ],
    stack: ['Team Hackgen', '6G & Future Networks', 'MeitY · NIXI · APNIC', 'ISEA'],
    imageUrl: '/aiori3-hackathon.jpg',
    displayUrl: 'AIORI 3 Hackathon · Level 2',
    liveUrl: '',
    repoUrl: '',
    noteWhy:
      'First national-level hackathon during B.Tech CSE — pushed me to read technical specs faster and lead a team under real evaluation deadlines.',
    noteArchitecture:
      'Completed the Level 2 online evaluation phase under track PS-016 (6G & Future Networks) as part of the AIORI Project, supported by MeitY, NIXI, the APNIC Foundation, and ISEA.',
    noteNext:
      'Start building live working code prototypes earlier in the hackathon cycle for future editions.',
    featured: false,
    order: 3,
  },
];

export const DEFAULT_JOURNEY = [
  {
    id: 'invertis-btech',
    period: '2026 – 2030',
    title: 'B.Tech in Computer Science & Engineering',
    organization: 'Invertis University, Bareilly, UP',
    detail: 'Currently in 1st Year, 2nd Semester — building fundamentals in Java (DSA), programming, and web development.',
    type: 'Education',
    order: 1,
  },
  {
    id: 'invertis-cr',
    period: '2026 – Present',
    title: 'Class Representative (CR)',
    organization: 'Invertis University, Bareilly, UP',
    detail: 'Coordinate communication between students and faculty, share academic updates and notices, and help run class activities.',
    type: 'Campus Role',
    order: 2,
  },
  {
    id: 'class-12',
    period: '2026',
    title: 'Class XII (UP Board) — 65%',
    organization: 'Pramode Inter College, Sahaswan, UP',
    detail: 'Completed higher secondary education under UP Board.',
    type: 'Education',
    order: 3,
  },
  {
    id: 'class-10',
    period: '2024',
    title: 'Class X (UP Board) — 77%',
    organization: 'Pramode Inter College, Sahaswan, UP',
    detail: 'Completed secondary education under UP Board.',
    type: 'Education',
    order: 4,
  },
];

export const DEFAULT_BLOGS = [
  {
    id: 'bazaarbook-notes',
    title: 'What I learned building BazaarBook for everyday shops',
    category: 'Web Dev',
    excerpt: 'Keeping daily billing and udhar screens usable on low-end phones taught me more than any tutorial.',
    content:
      'When I started BazaarBook, I wanted a straightforward digital bahi khata that felt familiar to small Indian shopkeepers instead of looking like enterprise accounting software.\n\nThe biggest practical lesson was mobile clarity: keeping inputs large, avoiding nested menus for simple bills, and making printable A4 invoices work cleanly from the browser.\n\nOn the backend side, wiring Firebase Auth alongside a Cloud Function for bcrypt mobile + password login forced me to think seriously about keeping credentials off the browser and writing strict Firestore rules.',
    date: 'Dec 2026',
    readTime: '3 min read',
    published: true,
    order: 1,
  },
  {
    id: 'lifeos-firebase',
    title: 'Structuring per-user data in LifeOS with Firebase',
    category: 'Firebase',
    excerpt: 'How Firestore UID rules and a labelled demo mode made a personal workspace safer and easier to try.',
    content:
      'LifeOS holds personal stuff — tasks, habits, goals, mood check-ins, and finance notes. That meant one user must never accidentally read another user’s documents.\n\nGrouping private data per UID and enforcing strict security rules kept the architecture clean and predictable. I also added a clearly labelled demo mode so visitors without Firebase credentials configured can still explore the interface safely.\n\nNext up for me is tightening mobile check-ins so adding a daily habit takes less than two taps.',
    date: 'Dec 2026',
    readTime: '3 min read',
    published: true,
    order: 2,
  },
  {
    id: 'java-dsa-first-year',
    title: 'Balancing Java (DSA) practice with 1st-year college classes',
    category: 'Java & DSA',
    excerpt: 'Why short, consistent daily sessions beat random marathon weekends for a fresher CS student.',
    content:
      'As a 1st-year, 2nd-semester B.Tech CSE student, it is easy to get distracted trying to learn ten frameworks at once.\n\nWhat actually sticks for me is splitting my week simply: keep daily time for core Java syntax and DSA problem-solving, and use weekends or evenings to push small improvements to real web projects.\n\nConsistency matters way more than pretending to know everything on day one.',
    date: 'Nov 2026',
    readTime: '2 min read',
    published: true,
    order: 3,
  },
  {
    id: 'vibe-coding-honestly',
    title: 'Using prompt writing & vibe coding without skipping fundamentals',
    category: 'AI Workflow',
    excerpt: 'AI tools help you ship faster, as long as you still read, debug, and understand what goes live.',
    content:
      'I list prompt writing and vibe coding openly in my skills because they are a real part of how modern students learn and prototype faster.\n\nThe rule I try to follow is simple: never blindly ship code I cannot explain. If a layout breaks, a Firestore rule rejects a write, or a state bug pops up, stepping through the actual files line by line is where real learning happens.\n\nTools speed up the draft — curiosity and debugging make you an engineer.',
    date: 'Nov 2026',
    readTime: '2 min read',
    published: true,
    order: 4,
  },
];
