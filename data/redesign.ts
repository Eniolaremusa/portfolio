/**
 * Content for the redesigned homepage.
 * Copy rules: short, plain, sentence case, no em dashes, no invented facts.
 */

export const site = {
  name: "Eniola Aigbokhaode",
  email: "aigbokhaode0@gmail.com",
  linkedin: "https://www.linkedin.com/in/eniola-aigbokhaode/",
  github: "https://github.com/Eniolaremusa",
} as const;

export const profile = {
  role: "Product designer",
  photo: { src: "/redesign/portrait-cafe.jpg", alt: "Eniola at a cafe table, smiling" },
  intro:
    "I design and build B2B software for complex industries, from field service to care operations. Most of my work is making dense tools feel calm to use.",
  /** Not on the current site. Add a city or region and it shows in the profile. */
  location: "" as string,
};

/** "Off screen I'm usually reading, painting or tinkering with embedded systems." Each item shows a photo. */
export const offScreen = [
  { word: "reading", src: "/redesign/hobby-reading.jpg", alt: "A book page with one line highlighted" },
  { word: "painting", src: "/redesign/hobby-painting.jpg", alt: "A painting of pink flowers on a blue canvas" },
  { word: "embedded systems", src: "/redesign/hobby-coding.jpg", alt: "A small screen wired to a microcontroller" },
] as const;

/** The four grid cells around the profile, in order: top left, bottom left, top right, bottom right. */
export const heroCells = ["font-selector", "health-prog", "stock-purchase", "expense-summary"] as const;

export interface WorkItem {
  slug: string;
  href: string;
  external?: boolean;
  title: string;
  industry: string;
  summary: string;
  metric: string;
  frame: "screen" | "phones" | "sheet";
  tone: "sand" | "stone" | "mist" | "paper";
  images: { src: string; alt: string }[];
}

export const work: WorkItem[] = [
  {
    slug: "cbf-flo",
    href: "/cbf-flo",
    title: "CBF Flo",
    industry: "Field service SaaS",
    summary: "Leads, pricing, scheduling and payroll for commercial cleaning teams.",
    metric: "Estimates in 15 minutes, down from up to an hour",
    frame: "screen",
    tone: "sand",
    images: [{ src: "/Preview overlay/Cbf flo/Operations.png", alt: "CBF Flo dashboard with revenue forecast" }],
  },
  {
    slug: "onarvo-care",
    href: "/onarvo-care",
    title: "Onarvo Care",
    industry: "Care operations",
    summary: "Revisiting the medication flow I designed for a home care platform.",
    metric: "Self-initiated redesign of medication management",
    frame: "screen",
    tone: "stone",
    images: [{ src: "/images/onarvo-care/thumbnail.png", alt: "Onarvo Care patient overview above a prescriptions table with status badges" }],
  },
  {
    slug: "applatch",
    href: "/applatch",
    title: "Applatch",
    industry: "Kids edtech",
    summary: "Kids earn screen time by learning. Parents keep control.",
    metric: "Sign-up completion up 40%",
    frame: "phones",
    tone: "mist",
    images: [
      { src: "/Preview overlay/Applatch/Gems.png", alt: "Applatch milestones screen with a gemstone reward" },
      { src: "/Preview overlay/Applatch/Profiles.png", alt: "Applatch parent view listing each child's device" },
    ],
  },
  {
    slug: "deploy-design-system",
    href: "https://www.figma.com/design/w3grv6yecuFM6MUWwJZJ2v/Deploy-DS---Portfolio?node-id=533-3025",
    external: true,
    title: "Deploy Design System",
    industry: "Design systems",
    summary: "A component library from foundations to data-heavy patterns.",
    metric: "30+ component types",
    frame: "sheet",
    tone: "paper",
    images: [{ src: "/Preview overlay/Deploy Design system/Frame 1618873209.png", alt: "Form, tooltip, upload and menu components" }],
  },
];

export interface Artifact {
  slug: string;
  title: string;
  /** Leave out when there is nothing to open: the tile shows, but isn't a link. */
  href?: string;
  external?: boolean;
  /** One plain line on what it is. From the original site and case studies. */
  description: string;
  poster: string;
  video?: string;
  /** The video's own width / height, so the full-screen view can size it before it loads */
  ratio?: string;
  aspect: string;
  /** object-position for the crop */
  focus?: string;
}

export const artifacts: Artifact[] = [
  {
    slug: "font-selector",
    title: "Font Selector",
    description: "Find fonts that match your style by adjusting warmth, presence, width and serifness.",
    href: "https://font-selector-phi.vercel.app/",
    external: true,
    poster: "/Explorations/font-selector-poster.webp",
    video: "/Explorations/font-selector.mp4",
    ratio: "1600 / 1200",
    aspect: "4 / 3",
  },
  {
    slug: "health-prog",
    title: "Health Prog",
    description: "Visuals embedded in scientific papers, so a dense passage is easier to understand.",
    href: "https://healthprog.vercel.app/#reading",
    external: true,
    poster: "/Explorations/health-prog-poster.webp",
    video: "/Explorations/health-prog.mp4",
    ratio: "1600 / 978",
    aspect: "4 / 5",
  },
  {
    slug: "farm-ai",
    title: "FarmAI",
    description: "Discover which crops suit a piece of farmland using simulated USDA soil data.",
    href: "https://farm-ai-mu.vercel.app/",
    external: true,
    poster: "/Explorations/farm-ai-poster.webp",
    video: "/Explorations/farm-ai.mp4",
    ratio: "1440 / 1080",
    aspect: "4 / 5",
    focus: "55% 70%",
  },
  {
    slug: "stock-purchase",
    title: "Stock Purchase",
    description: "Buying stocks on the web, from picking a stock to completing the purchase.",
    href: "https://stock-purchase-amber.vercel.app/",
    external: true,
    poster: "/Explorations/stock-purchase-poster.webp",
    video: "/Explorations/stock-purchase.mp4",
    ratio: "1600 / 1200",
    aspect: "1 / 1",
  },
  {
    slug: "expense-summary",
    title: "Expense summary",
    description: "An expense checked against company policy, with an assistant for follow-up questions.",
    poster: "/Explorations/expense-summary-poster.webp",
    video: "/Explorations/expense-summary.mp4",
    ratio: "1600 / 1002",
    aspect: "16 / 10",
  },
  {
    slug: "homeward-map",
    title: "Homeward care map",
    description: "Assigning nurses on a map that shows distance, skill match and route impact first.",
    poster: "/case study/Homeward/Home ds2.svg",
    aspect: "16 / 10",
    focus: "40% 30%",
  },
  {
    slug: "homeward-intake",
    title: "Homeward intake",
    description: "A three-step patient intake that follows how coordinators gather information.",
    poster: "/case study/Homeward/Home ds1a.svg",
    aspect: "3 / 4",
    focus: "70% 20%",
  },
  {
    slug: "homeward",
    title: "Homeward",
    description: "Coordinating clinical home care without spreadsheets and group texts.",
    poster: "/images/home/case-studies/Homeward case study.svg",
    aspect: "16 / 9",
  },
];

export interface Article {
  slug: string;
  title: string;
  summary: string;
  date: string;
  status: "draft" | "published";
  minutes?: number;
  body?: string[];
}

/** Placeholder drafts drawn from real project decisions. Replace with real posts. */
/** Writing is hidden for now: no homepage section, no dock item, and /writing pages 404. */
export const showWriting = false;

export const writing: Article[] = [
  { slug: "the-fallback-that-never-blocks", title: "The fallback that never blocks", summary: "Automation is only as good as what happens when it fails.", date: "2026", status: "draft" },
  { slug: "hide-the-name-keep-the-leaderboard", title: "Hide the name, keep the leaderboard", summary: "Designing for kids without designing out the fun.", date: "2026", status: "draft" },
  { slug: "designing-past-figma", title: "Designing past Figma", summary: "What changed when I started shipping my own prototypes.", date: "2026", status: "draft" },
];
