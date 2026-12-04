/**
 * Central editable portfolio configuration for Hammad — Web Developer.
 * Update images, metrics, projects, journal entries, and contact details here.
 */

import corporatePlatformImg from '../assets/images/work_corporate_platform_1796065761172.jpg';
import corporatePlatformWebp from '../assets/images/work_corporate_platform_1796065761172.webp';
import ecommerceStorefrontImg from '../assets/images/work_ecommerce_storefront_1796065762064.jpg';
import ecommerceStorefrontWebp from '../assets/images/work_ecommerce_storefront_1796065762064.webp';
import creativeLandingImg from '../assets/images/work_creative_landing_1796065761901.jpg';
import creativeLandingWebp from '../assets/images/work_creative_landing_1796065761901.webp';
import wordpressStudioImg from '../assets/images/work_wordpress_studio_1796065762692.jpg';
import wordpressStudioWebp from '../assets/images/work_wordpress_studio_1796065762692.webp';
import interactiveWebglImg from '../assets/images/work_interactive_webgl_1796065763332.jpg';
import interactiveWebglWebp from '../assets/images/work_interactive_webgl_1796065763332.webp';

const PROFILE_PORTRAIT_URL = `${import.meta.env.BASE_URL}assets/aistudio/f1c658c7-916f-4b6f-be3b-90f07eca1760_c5ac4994.jpg`;

export interface StatMetric {
  id: string;
  label: string;
  /** Set a real number (e.g., "24+") when ready. Leave null to avoid fabricated numbers. */
  value: string | null;
  note: string;
}

export interface ServiceItem {
  number: string;
  title: string;
  summary: string;
  capabilities: string[];
  focusArea: string;
  diagramType: 'architecture' | 'wordpress' | 'frontend' | 'ecommerce' | 'ui' | 'optimization';
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: 'Web Development' | 'E-Commerce' | 'WordPress' | 'Interactive';
  categoryLabel: string;
  shortDescription: string;
  fullDescription: string;
  /** Replace with your live project screenshot path when available */
  image: string;
  imageWebp?: string;
  imageAlt: string;
  technologies: string[];
  deliverables: string[];
  architectureNotes: string;
  /** Replace with live site URL or case study URL when ready */
  liveUrl: string | null;
}

export interface SkillNode {
  id: string;
  label: string;
  group: 'Core Front-End' | 'WordPress Ecosystem' | 'Motion & Workflow';
  x: number; // Percentage 0..100 on desktop constellation
  y: number; // Percentage 0..100 on desktop constellation
  summary: string;
  focus: string;
  connections: string[];
}

export interface ProcessStep {
  number: string;
  title: string;
  tagline: string;
  description: string;
  outputs: string[];
}

export interface JournalEntry {
  id: string;
  index: string;
  topic: string;
  title: string;
  excerpt: string;
  readTime: string;
  body: string[];
  keyTakeaway: string;
}

export const BRAND = {
  name: 'Hammad',
  monogram: 'H.',
  role: 'Web Developer',
  identityLine:
    'Creative Web Developer · WordPress Developer · Front-End Developer · Digital Experience Creator',
  heroIntroduction:
    'I build digital experiences that combine creative design, powerful functionality, and meaningful interactions.',
  shortDescription:
    'I transform ideas into modern, responsive, and interactive websites. My focus is on creating digital experiences that look exceptional, perform smoothly, and make an impact.',
  heroSupporting:
    "I'm Hammad, a web developer passionate about building modern websites, creative interfaces, and powerful digital experiences.",
  location: 'Pakistan',
  availability: 'Available for freelance projects',
  introStatus: 'Available for Projects',
  aboutPortrait: PROFILE_PORTRAIT_URL,
  aboutPortraitAlt: 'Hammad — Creative Web Developer monochrome studio portrait',
  contact: {
    email: 'Hammaddeveloper2000@gmail.com',
    emailHref: 'mailto:Hammaddeveloper2000@gmail.com',
    phone: '+92 316 2934207',
    phoneHref: 'tel:+923162934207',
    /**
     * WEB3FORMS INTEGRATION (works on both Vercel and static GitHub Pages):
     * Public Web3Forms Access Key (designed for client-side form submission).
     * Can also be overridden via VITE_WEB3FORMS_ACCESS_KEY environment variable.
     */
    web3formsEndpoint: 'https://api.web3forms.com/submit',
    web3formsAccessKey:
      import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '50588cb1-4822-44b2-a637-d8072e270764',
    socials: [
      {
        id: 'behance' as const,
        label: 'Behance',
        handle: 'behance.net/muhammadhammad2000',
        href: 'https://www.behance.net/muhammadhammad2000',
      },
      {
        id: 'linkedin' as const,
        label: 'LinkedIn',
        handle: 'linkedin.com/in/hammad-maddy',
        href: 'https://www.linkedin.com/in/hammad-maddy',
      },
    ],
  },
};

export const ABOUT_STATS: StatMetric[] = [
  {
    id: 'projects',
    label: 'Projects Completed',
    value: '8',
    note: 'Projects completed',
  },
  {
    id: 'clients',
    label: 'Happy Clients',
    value: '5',
    note: 'Happy clients',
  },
  {
    id: 'experience',
    label: 'Years of Experience',
    value: '5',
    note: 'Years of experience',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    number: '01',
    title: 'Web Development',
    summary: 'Modern, responsive, high-performance websites built around business needs.',
    capabilities: [
      'Custom responsive site architecture',
      'Clean semantic markup & SEO-ready foundations',
      'Cross-browser performance and reliability',
    ],
    focusArea: 'Full-cycle production builds tailored to real business goals.',
    diagramType: 'architecture',
  },
  {
    number: '02',
    title: 'WordPress Development',
    summary:
      'Custom WordPress websites, Elementor development, theme customization, and dynamic functionality.',
    capabilities: [
      'Custom WordPress themes & tailored Elementor systems',
      'Dynamic content types, custom fields & templates',
      'Maintainable admin workflows for non-technical teams',
    ],
    focusArea: 'Flexible CMS architecture that empowers teams without sacrificing design fidelity.',
    diagramType: 'wordpress',
  },
  {
    number: '03',
    title: 'Front-End Development',
    summary:
      'Interactive interfaces using HTML, CSS, JavaScript, and modern front-end technologies.',
    capabilities: [
      'Fluid layout systems and micro-interactions',
      'GSAP scroll choreography and tactile transitions',
      'Accessible, keyboard-friendly component engineering',
    ],
    focusArea: 'Bringing visual direction to life with smooth, expressive browser motion.',
    diagramType: 'frontend',
  },
  {
    number: '04',
    title: 'E-Commerce Development',
    summary:
      'WooCommerce stores, product experiences, custom features, and shopping functionality.',
    capabilities: [
      'Custom WooCommerce storefront & product layouts',
      'Streamlined cart, checkout & filtering flows',
      'Catalog structure designed for browsing clarity',
    ],
    focusArea: 'Frictionless digital storefronts crafted to showcase products with authority.',
    diagramType: 'ecommerce',
  },
  {
    number: '05',
    title: 'UI Implementation',
    summary:
      'Turning creative designs into responsive, pixel-conscious web experiences.',
    capabilities: [
      'Faithful Figma-to-code translation across breakpoints',
      'Precision spacing, typography & visual hierarchy',
      'Component consistency from desktop to mobile',
    ],
    focusArea: 'Respecting every spacing token, curve, and typographic detail from design to browser.',
    diagramType: 'ui',
  },
  {
    number: '06',
    title: 'Website Optimization',
    summary: 'Performance improvements, responsive fixes, and technical website optimization.',
    capabilities: [
      'Core Web Vitals & asset loading improvements',
      'Responsive layout auditing and breakpoint fixes',
      'Clean code refactoring and caching setup',
    ],
    focusArea: 'Removing friction so existing websites feel fast, crisp, and dependable.',
    diagramType: 'optimization',
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'corporate-website-development',
    index: '01',
    title: 'Corporate Website Development',
    category: 'Web Development',
    categoryLabel: 'Web Development · Brand Architecture',
    shortDescription:
      'A structured, high-contrast corporate digital presence engineered for clarity, responsive precision, and executive storytelling.',
    fullDescription:
      'Designed and built to present complex organizational services with editorial restraint. The layout pairs bold architectural typography with clear navigation pathways, fast-loading responsive templates, and clean modular sections that scale effortlessly as the company grows.',
    image: corporatePlatformImg,
    imageWebp: corporatePlatformWebp,
    imageAlt: 'Dark architectural corporate website presented on a floating obsidian studio display',
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Design', 'GSAP'],
    deliverables: [
      'Multi-page responsive corporate architecture',
      'Editorial grid system and modular page templates',
      'Smooth scroll-triggered section transitions',
      'Technical speed and semantic structure optimization',
    ],
    architectureNotes:
      'Built around a strict modular grid so new corporate announcements, leadership profiles, and service briefs publish cleanly without breaking visual alignment.',
    liveUrl: null,
  },
  {
    id: 'ecommerce-website',
    index: '02',
    title: 'E-Commerce Website',
    category: 'E-Commerce',
    categoryLabel: 'E-Commerce · WooCommerce Storefront',
    shortDescription:
      'A refined WooCommerce shopping experience emphasizing product presentation, intuitive discovery, and smooth checkout flows.',
    fullDescription:
      'Crafted as a dark-studio digital storefront where hardware and physical products take center stage. Custom product galleries, attribute filtering, responsive drawer navigation, and streamlined WooCommerce templates work together to keep focus on the catalog.',
    image: ecommerceStorefrontImg,
    imageWebp: ecommerceStorefrontWebp,
    imageAlt: 'Dark minimalist e-commerce storefront showcasing matte black audio hardware',
    technologies: ['WordPress', 'WooCommerce', 'PHP', 'CSS3', 'JavaScript'],
    deliverables: [
      'Custom WooCommerce product & archive templates',
      'Interactive category filtering and search refinement',
      'Mobile-first cart and checkout optimization',
      'Asset compression for crisp, rapid image browsing',
    ],
    architectureNotes:
      'Customized WooCommerce template hooks directly in PHP to remove unnecessary markup bloat while maintaining full compatibility with standard payment and shipping extensions.',
    liveUrl: null,
  },
  {
    id: 'creative-landing-page',
    index: '03',
    title: 'Creative Landing Page',
    category: 'Interactive',
    categoryLabel: 'Front-End · Kinetic Campaign Experience',
    shortDescription:
      'A focused product-launch landing experience combining expressive typography, scroll choreography, and dramatic dark-mode art direction.',
    fullDescription:
      'Engineered to build anticipation from the first scroll frame. Oversized geometric headlines, warm accent lighting, and GSAP ScrollTrigger timelines choreograph each reveal so visitors absorb the product story without visual clutter.',
    image: creativeLandingImg,
    imageWebp: creativeLandingWebp,
    imageAlt: 'Interactive dark-mode creative product launch landing page on a wide studio screen',
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'GSAP', 'Website Optimization'],
    deliverables: [
      'Scroll-choreographed hero and feature storytelling',
      'GPU-accelerated transform and opacity transitions',
      'High-conversion inquiry capture section',
      'Graceful reduced-motion adaptation',
    ],
    architectureNotes:
      'Every motion beat is restricted to compositor properties (transform and opacity) to maintain fluid frame pacing across both desktop monitors and mobile screens.',
    liveUrl: null,
  },
  {
    id: 'wordpress-elementor-project',
    index: '04',
    title: 'WordPress / Elementor Project',
    category: 'WordPress',
    categoryLabel: 'WordPress · Custom Elementor System',
    shortDescription:
      'A bespoke studio website built on WordPress and Elementor with custom dynamic templates and clean editorial craftsmanship.',
    fullDescription:
      'Bridging creative studio aesthetics with effortless content management. Custom global design tokens, dynamic portfolio post types, and tailored Elementor components allow the site owner to publish new case studies in minutes while preserving disciplined spacing and typography.',
    image: wordpressStudioImg,
    imageWebp: wordpressStudioWebp,
    imageAlt: 'Bespoke WordPress architecture studio website displayed on a matte dark monitor',
    technologies: ['WordPress', 'Elementor', 'PHP', 'Responsive Design', 'Website Optimization'],
    deliverables: [
      'Custom design system configured inside Elementor',
      'Dynamic project templates and reusable content blocks',
      'Clean responsive layout across desktop, tablet, and mobile',
      'Lightweight script loading and performance tuning',
    ],
    architectureNotes:
      'Structured with reusable templates and trimmed DOM nesting to avoid the sluggish page weight common in off-the-shelf page-builder sites.',
    liveUrl: null,
  },
  {
    id: 'interactive-web-experience',
    index: '05',
    title: 'Interactive Web Experience',
    category: 'Interactive',
    categoryLabel: 'Creative Development · Spatial & Motion Web',
    shortDescription:
      'An experimental browser experience uniting spatial 3D visuals, tactile pointer interactions, and cinematic pacing.',
    fullDescription:
      'Created to explore how sculptural 3D geometry and editorial typography can coexist seamlessly in the browser. Pointer-reactive parallax, subtle depth lighting, and synchronized smooth scrolling turn a standard web showcase into an immersive digital exhibition.',
    image: interactiveWebglImg,
    imageWebp: interactiveWebglWebp,
    imageAlt: 'Curved dark gallery screen displaying an interactive 3D geometric monolith with ember light rays',
    technologies: ['JavaScript', 'GSAP', 'HTML5', 'CSS3', 'Git'],
    deliverables: [
      'Interactive 3D scene composition and lighting',
      'Synchronized smooth scroll and section transitions',
      'Responsive fallback handling for non-WebGL devices',
      'Version-controlled modular front-end codebase',
    ],
    architectureNotes:
      'Pairs procedural geometry and instanced particles with clean hardware detection so visual ambition never comes at the expense of usability or legibility.',
    liveUrl: null,
  },
];

export const SKILL_NODES: SkillNode[] = [
  {
    id: 'html5',
    label: 'HTML5',
    group: 'Core Front-End',
    x: 16,
    y: 26,
    summary: 'Semantic document architecture built for accessibility, crawlability, and structural clarity.',
    focus: 'Accessible landmarks, clean DOM trees, and structured content hierarchy.',
    connections: ['css3', 'javascript', 'responsive'],
  },
  {
    id: 'css3',
    label: 'CSS3',
    group: 'Core Front-End',
    x: 34,
    y: 16,
    summary: 'Modern Grid, Flexbox, custom properties, fluid typography, and tactile visual polish.',
    focus: 'Maintainable layout systems and crisp dark-mode contrast discipline.',
    connections: ['html5', 'javascript', 'responsive', 'gsap'],
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    group: 'Core Front-End',
    x: 49,
    y: 38,
    summary: 'Interactive application logic, state handling, DOM choreography, and modular browser features.',
    focus: 'Responsive interactions, form workflows, and clean event-driven code.',
    connections: ['html5', 'css3', 'gsap', 'git', 'optimization'],
  },
  {
    id: 'responsive',
    label: 'Responsive Design',
    group: 'Core Front-End',
    x: 20,
    y: 62,
    summary: 'Fluid experiences that adapt deliberately from ultra-wide desktop displays down to handheld phones.',
    focus: 'Fluid spacing scales, touch-friendly controls, and zero horizontal overflow.',
    connections: ['html5', 'css3', 'elementor', 'optimization'],
  },
  {
    id: 'gsap',
    label: 'GSAP',
    group: 'Motion & Workflow',
    x: 56,
    y: 16,
    summary: 'Timeline orchestration and ScrollTrigger storytelling that give websites cinematic rhythm.',
    focus: 'Pinning, scrubbed reveals, and compositor-only GPU motion.',
    connections: ['css3', 'javascript', 'optimization'],
  },
  {
    id: 'wordpress',
    label: 'WordPress',
    group: 'WordPress Ecosystem',
    x: 72,
    y: 44,
    summary: 'Custom themes, tailored page architectures, and scalable content management systems.',
    focus: 'Clean theme customization, custom post types, and editorial control.',
    connections: ['elementor', 'woocommerce', 'php', 'optimization'],
  },
  {
    id: 'elementor',
    label: 'Elementor',
    group: 'WordPress Ecosystem',
    x: 56,
    y: 72,
    summary: 'Design-faithful visual page systems engineered with global tokens and clean container structure.',
    focus: 'Reusable templates, dynamic tags, and lean DOM layout practices.',
    connections: ['wordpress', 'responsive', 'woocommerce'],
  },
  {
    id: 'woocommerce',
    label: 'WooCommerce',
    group: 'WordPress Ecosystem',
    x: 84,
    y: 74,
    summary: 'Tailored online stores with custom product displays, filtering, and smooth checkout journeys.',
    focus: 'Storefront customization, product architecture, and conversion clarity.',
    connections: ['wordpress', 'elementor', 'php'],
  },
  {
    id: 'php',
    label: 'PHP',
    group: 'WordPress Ecosystem',
    x: 87,
    y: 26,
    summary: 'Server-side WordPress template logic, custom hooks, dynamic queries, and WooCommerce extensions.',
    focus: 'Clean template overrides, custom functions, and reliable CMS behavior.',
    connections: ['wordpress', 'woocommerce', 'git'],
  },
  {
    id: 'git',
    label: 'Git',
    group: 'Motion & Workflow',
    x: 72,
    y: 14,
    summary: 'Disciplined version control, structured commits, and dependable deployment workflows.',
    focus: 'Branch hygiene, safe iteration, and collaborative handoffs.',
    connections: ['javascript', 'php'],
  },
  {
    id: 'optimization',
    label: 'Website Optimization',
    group: 'Motion & Workflow',
    x: 37,
    y: 84,
    summary: 'Speed tuning, lean asset pipelines, responsive debugging, and smooth runtime performance.',
    focus: 'Fast initial paint, lazy loading, and responsive stability.',
    connections: ['javascript', 'responsive', 'wordpress', 'gsap'],
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    title: 'Discover',
    tagline: 'Understanding the project, goals, and audience.',
    description:
      'Every strong digital product starts with clarity. Before writing a line of code, I map out your objectives, target audience, content priorities, and technical requirements so every later decision has purpose.',
    outputs: ['Project brief & goals', 'Site structure & content flow', 'Technical stack plan'],
  },
  {
    number: '02',
    title: 'Design',
    tagline: 'Planning layouts, structure, and visual direction.',
    description:
      'Translating strategy into visual hierarchy, responsive grid rhythms, and interactive moments. We establish typography, spacing discipline, and user journeys that make the brand unmistakable.',
    outputs: ['Layout & wireframe structure', 'Visual & typographic direction', 'Interaction & motion map'],
  },
  {
    number: '03',
    title: 'Develop',
    tagline: 'Building responsive, functional, and interactive experiences.',
    description:
      'Crafting clean, maintainable front-end code, custom WordPress or WooCommerce architecture, and scroll-driven interactions. Every breakpoint and hover state is engineered with precision.',
    outputs: ['Responsive front-end build', 'WordPress / custom functionality', 'Motion & interactive polish'],
  },
  {
    number: '04',
    title: 'Deliver',
    tagline: 'Testing, optimizing, and launching the final website.',
    description:
      'Rigorous cross-device testing, performance tuning, accessibility checks, and smooth deployment. You receive a fast, dependable website ready to make an immediate impression.',
    outputs: ['Cross-browser & mobile QA', 'Speed & SEO fundamentals', 'Production launch & handoff'],
  },
];

export const JOURNAL_ENTRIES: JournalEntry[] = [
  {
    id: 'modern-web-development',
    index: '01',
    topic: 'Modern Web Development',
    title: 'Designing for Speed Without Sacrificing Atmosphere',
    excerpt:
      'How disciplined layout architecture, selective motion, and lean asset pipelines let dark cinematic websites feel instantaneous.',
    readTime: '4 min read',
    body: [
      'A memorable website should never force visitors to choose between visual craft and responsiveness. Too often, ambitious portfolios overload the main thread with heavy unoptimized assets, layout-thrashing animations, and bloated libraries.',
      'The most effective creative builds rely on restraint: animating strictly compositor-friendly properties like transform and opacity, lazy-loading below-the-fold media, and ensuring the typography and grid carry the experience even before interactive scripts finish initializing.',
      'When performance is treated as a design material rather than an afterthought, every scroll transition feels heavier, calmer, and more intentional.',
    ],
    keyTakeaway:
      'Atmospheric web design works best when visual drama is paired with disciplined, lightweight engineering.',
  },
  {
    id: 'wordpress-development',
    index: '02',
    topic: 'WordPress Development',
    title: 'Building Editorial-Grade WordPress Sites That Teams Actually Enjoy Editing',
    excerpt:
      'Structuring Elementor systems, global design tokens, and custom templates so bespoke design stays intact long after launch.',
    readTime: '5 min read',
    body: [
      'WordPress powers an enormous share of the web, yet many WordPress builds drift away from their original visual quality within months of launch because content teams are handed rigid or overly tangled page builders.',
      'By combining clean custom templates, clearly scoped Elementor containers, and centralized typography and color tokens, a WordPress site can retain magazine-level visual consistency while remaining effortless to update.',
      'Good CMS development respects both visitors on the front end and editors working inside the dashboard every week.',
    ],
    keyTakeaway:
      'Structured templates and disciplined container hierarchy turn WordPress into a refined, long-lasting digital platform.',
  },
  {
    id: 'creative-website-design',
    index: '03',
    topic: 'Creative Website Design',
    title: 'Why Typography and Pacing Carry More Weight Than Decorative Effects',
    excerpt:
      'Using scale contrast, dark negative space, and single-accent discipline to create immediate presence on screen.',
    readTime: '3 min read',
    body: [
      'When visitors land on an unforgettable portfolio or studio site, the first feeling rarely comes from a complex gadget—it comes from proportion. Oversized display type balanced against generous dark canvas immediately establishes confidence.',
      'Reserving a single vibrant accent color exclusively for moments of focus and interaction creates natural visual guidance without needing loud gradients or crowded borders.',
      'Letting sections breathe gives each story beat room to register before the visitor scrolls to the next.',
    ],
    keyTakeaway:
      'Intentional spacing, strong typographic hierarchy, and color restraint create timeless digital impact.',
  },
  {
    id: 'front-end-experiments',
    index: '04',
    topic: 'Front-End Experiments',
    title: 'Synchronizing Scroll Choreography with Tactile Micro-Interactions',
    excerpt:
      'Notes on pairing smooth scrolling, GSAP ScrollTrigger timelines, and subtle 3D depth without hijacking user control.',
    readTime: '4 min read',
    body: [
      'Scroll-driven storytelling is one of the most rewarding tools in front-end development—when it respects the visitor. Smooth scroll interpolation and pinned galleries should feel responsive to the wheel or trackpad, never sluggish or trapped.',
      'Synchronizing Lenis scroll frames cleanly with GSAP ScrollTrigger keeps pinned transitions locked and jitter-free, while honoring prefers-reduced-motion guarantees every visitor has a comfortable path through the site.',
      'The best interactions feel discovered rather than forced: a subtle shift on hover, a clean image reveal, or a 3D form responding softly to pointer movement.',
    ],
    keyTakeaway:
      'Great interactive motion amplifies clarity and narrative flow while always keeping the user in complete control.',
  },
];

export const PROJECT_TYPES = [
  'WordPress Website',
  'Elementor Website',
  'Custom Website Development',
  'Website Redesign',
  'E-commerce / WooCommerce',
  'Landing Page',
  'Website Speed Optimization',
  'Bug Fixing / Website Maintenance',
  'React / Frontend Development',
  'Other',
] as const;

export const PROJECT_BUDGETS = [
  'Under $100',
  '$100–$300',
  '$300–$500',
  '$500–$1,000',
  '$1,000–$2,500',
  '$2,500+',
  'Not sure yet',
] as const;

export const PROJECT_TIMELINES = [
  'ASAP',
  'Within 1 week',
  '2–4 weeks',
  '1–2 months',
  'Flexible / No fixed deadline',
] as const;

export const CONTACT_METHODS = ['Email', 'WhatsApp', 'Phone'] as const;
