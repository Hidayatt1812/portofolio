// ============================================================
// DATA PORTOFOLIO — Muhammad Hidayat Tasidin
// Edit file ini untuk mengubah konten portofolio
// ============================================================

export const profileData = {
  name: 'Muhammad Hidayat Tasidin',
  greeting: '👋 Hi, Selamat Datang',
  title: 'Engineering Physics Student',
  subtitle: 'IoT  •  Embedded Systems  •  Web Development',
  bio: 'Dedicated and driven professional with expertise in IoT, embedded systems, and web development. Passionate about continuous learning and making meaningful contributions.',
  motto: 'Perseverance and continuous learning are the keys to success.',
  location: 'Surabaya, Indonesia',
  email: 'muhammad.hidayat.tasidin@gmail.com',
  github: 'github.com/mhidayatt',
  linkedin: 'linkedin.com/in/mhidayatt',
  instagram: 'mhidayatt.1812',
  available: true,
};

export const statsData = [
  { label: 'Projects', value: '15+' },
  { label: 'Years', value: '4+' },
  { label: 'Technologies', value: '10+' },
  { label: 'Organizations', value: '4' },
];

export const educationData = {
  university: 'Institut Teknologi Sepuluh Nopember',
  short: 'ITS Surabaya',
  degree: 'Bachelor of Engineering Physics',
  gpa: '3.33 / 4.00',
  period: 'Aug 2021 – Sep 2025',
  highlights: ["Laboratory Assistant", "Dean's List Recipient"],
};

export const skillsData = [
  {
    category: 'Frontend & Web',
    color: '#2563EB',
    skills: [
      { name: 'React.js', level: 85 },
      { name: 'Next.js', level: 82 },
      { name: 'TypeScript', level: 78 },
      { name: 'Tailwind CSS', level: 83 },
      { name: 'JavaScript', level: 86 },
    ],
  },
  {
    category: 'Embedded & IoT',
    color: '#10B981',
    skills: [
      { name: 'Arduino / ESP32', level: 88 },
      { name: 'Embedded C/C++', level: 82 },
      { name: 'MQTT Protocol', level: 80 },
      { name: 'FreeRTOS', level: 72 },
    ],
  },
  {
    category: 'Data & AI',
    color: '#F97316',
    skills: [
      { name: 'Python', level: 84 },
      { name: 'OpenCV', level: 76 },
      { name: 'Machine Learning', level: 70 },
      { name: 'Image Processing', level: 75 },
    ],
  },
  {
    category: 'Tools & DevOps',
    color: '#7C3AED',
    skills: [
      { name: 'Git & GitHub', level: 88 },
      { name: 'Linux', level: 75 },
      { name: 'Figma', level: 68 },
      { name: 'VS Code', level: 90 },
    ],
  },
];

export const projectsData = [
  // ── WORK ──────────────────────────────────────────────────
  {
    id: 'w1',
    title: 'IoT-Based Fuel Monitoring System',
    description:
      'Real-time fuel monitoring system for industrial vehicles using IoT sensors, MQTT communication, and a web dashboard built during internship at Elefante Infradiji Solusi.',
    tech: ['ESP32', 'MQTT', 'React', 'Node.js'],
    category: 'Work',
    github: 'https://github.com',
    live: '',
    featured: true,
    accentColor: '#2563EB',
  },
  // ── ACADEMIC ──────────────────────────────────────────────
  {
    id: 'a1',
    title: 'IoT AI Bird Repellent for Rice Fields',
    description:
      'Low-cost IoT device using AI and ultrasonic sound to repel rice-eating birds. Integrates embedded ML model with solar power and remote monitoring.',
    tech: ['Arduino', 'TensorFlow Lite', 'Python', 'MQTT'],
    category: 'Academic',
    github: 'https://github.com',
    live: '',
    featured: true,
    accentColor: '#10B981',
  },
  {
    id: 'a2',
    title: 'ECU for Dual Fuel Diesel Engine',
    description:
      'Custom Electronic Control Unit designed to optimize fuel injection timing for a dual-fuel diesel-natural gas engine configuration.',
    tech: ['Embedded C', 'STM32', 'CAN Bus', 'Oscilloscope'],
    category: 'Academic',
    github: 'https://github.com',
    live: '',
    featured: false,
    accentColor: '#F97316',
  },
  {
    id: 'a3',
    title: 'Non-Contact Optical Anthropometric System',
    description:
      'Accurate and precise non-contact measurement system for human body dimensions using structured light and computer vision algorithms.',
    tech: ['Python', 'OpenCV', 'Raspberry Pi', 'Point Cloud'],
    category: 'Academic',
    github: 'https://github.com',
    live: '',
    featured: false,
    accentColor: '#06B6D4',
  },
  {
    id: 'a4',
    title: 'iTag BLE Item Tracking (Trilateration)',
    description:
      'Indoor asset tracking system using Bluetooth Low Energy iTag beacons and trilateration algorithm to pinpoint object locations on a floor map.',
    tech: ['ESP32', 'BLE', 'Python', 'Trilateration'],
    category: 'Academic',
    github: 'https://github.com',
    live: '',
    featured: false,
    accentColor: '#7C3AED',
  },
  {
    id: 'a5',
    title: 'Rice Growth Analysis via UAV Imagery',
    description:
      'Final project: analyzing rice crop growth using vegetation indices (NDVI, NDRE) computed from RGB UAV/drone imagery with image processing pipelines.',
    tech: ['Python', 'OpenCV', 'NumPy', 'UAV/Drone'],
    category: 'Academic',
    github: 'https://github.com',
    live: '',
    featured: false,
    accentColor: '#10B981',
  },
  {
    id: 'a6',
    title: 'ECPS Laboratory Website',
    description:
      'Full frontend development of the Embedded Cyber Physical-Systems Laboratory official website, featuring member profiles, research publications, and lab activities.',
    tech: ['Next.js', 'Tailwind CSS', 'TypeScript', 'Vercel'],
    category: 'Academic',
    github: 'https://github.com',
    live: '',
    featured: false,
    accentColor: '#2563EB',
  },
  // ── EVENT ─────────────────────────────────────────────────
  {
    id: 'e1',
    title: 'Javanese Weton Accessories Business (PKM-K)',
    description:
      'Contemporary accessories business concept themed around Javanese Weton cultural tradition, awarded PKM-K research funding from the Ministry of Education.',
    tech: ['Business Plan', 'Figma', 'Social Media', 'Research'],
    category: 'Event',
    github: '',
    live: '',
    featured: false,
    accentColor: '#F43F5E',
  },
  {
    id: 'e2',
    title: 'Engineering Physics Week 2023 Website',
    description:
      'Official website for the annual Engineering Physics Week event at ITS — registration, schedule, and documentation portal built with React and deployed on Vercel.',
    tech: ['React', 'Tailwind CSS', 'Vercel'],
    category: 'Event',
    github: 'https://github.com',
    live: '',
    featured: false,
    accentColor: '#F59E0B',
  },
  {
    id: 'e3',
    title: 'Engineering Physics Week 2024 Website',
    description:
      'Updated and expanded version of the annual event website with improved UI, real-time registration, and sponsor integration.',
    tech: ['Next.js', 'Tailwind CSS', 'Vercel'],
    category: 'Event',
    github: 'https://github.com',
    live: '',
    featured: false,
    accentColor: '#F59E0B',
  },
  {
    id: 'e4',
    title: 'Hydroponic Community Service',
    description:
      'Community service project teaching hydroponic farming techniques to local residents using low-cost IoT monitoring for nutrient levels and pH.',
    tech: ['Arduino', 'IoT Sensors', 'Community', 'Education'],
    category: 'Event',
    github: '',
    live: '',
    featured: false,
    accentColor: '#10B981',
  },
];

export const experienceData = [
  {
    id: '1',
    type: 'work',
    role: 'IoT & Software Developer',
    company: 'Elefante Infradiji Solusi',
    location: 'Jakarta Barat',
    period: 'Nov 2024 – Mar 2025',
    description:
      'Developed IoT-based monitoring solutions and web applications for a tech company specializing in digital infrastructure, smart hardware, and mobile/web platforms.',
    color: '#2563EB',
  },
  {
    id: '2',
    type: 'organization',
    role: 'Staff IoT & Coordinator Data Resource Management',
    company: 'Embedded Cyber Physical-Systems Lab',
    location: 'ITS Surabaya',
    period: 'Jun 2022 – Dec 2024',
    description:
      'Managed IoT lab resources, mentored junior staff on embedded systems projects, and coordinated data management for research activities.',
    color: '#10B981',
  },
  {
    id: '3',
    type: 'organization',
    role: 'Staff Media & Communication',
    company: 'Technopreneurship Development Center',
    location: 'ITS Surabaya',
    period: 'Mar 2022 – Dec 2022',
    description:
      'Produced digital content and managed communication channels to promote entrepreneurship events and workshops for students.',
    color: '#F97316',
  },
  {
    id: '4',
    type: 'organization',
    role: 'Staff Media & Creative',
    company: 'Cakrawala Ilmiah',
    location: 'ITS Surabaya',
    period: 'Jun 2022 – Aug 2022',
    description:
      'Created visual content and managed social media for the scientific journal club to promote student research publications.',
    color: '#7C3AED',
  },
  {
    id: '5',
    type: 'organization',
    role: 'Staff Media & Creative',
    company: 'MeeraTV',
    location: 'ITS Surabaya',
    period: 'Jun 2022 – Sep 2022',
    description:
      'Produced video content and designed promotional materials for the campus media and broadcasting organization.',
    color: '#F43F5E',
  },
];

export const socialLinks = [
  {
    id: 'github',
    icon: 'chevron.left.forwardslash.chevron.right',
    label: 'GitHub',
    value: profileData.github,
    url: `https://${profileData.github}`,
    color: '#F3F4F6',
    bgColor: '#1F2937',
  },
  {
    id: 'linkedin',
    icon: 'person.fill',
    label: 'LinkedIn',
    value: profileData.linkedin,
    url: `https://${profileData.linkedin}`,
    color: '#0A66C2',
    bgColor: '#0C1929',
  },
  {
    id: 'instagram',
    icon: 'star.fill',
    label: 'Instagram',
    value: `@${profileData.instagram}`,
    url: `https://instagram.com/${profileData.instagram}`,
    color: '#E1306C',
    bgColor: '#1A0A14',
  },
  {
    id: 'email',
    icon: 'envelope.fill',
    label: 'Email',
    value: profileData.email,
    url: `mailto:${profileData.email}`,
    color: '#2563EB',
    bgColor: '#0C1229',
  },
];
