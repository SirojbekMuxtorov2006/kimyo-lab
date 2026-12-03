export const siteConfig = {
  name: "KimyoLab",
  tagline: "Kimyoni ko‘r, tajriba qil va tushun!",
  description:
    "Virtual kimyo laboratoriyasi, interaktiv 3D molekulalar va AI repetitor — O‘zbekiston ta’limi uchun.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://kimyolab.uz",
  email: "hello@kimyolab.uz",
  phone: "+998 (71) 200-00-00",
  location: "Samarqand, O‘zbekiston",
  social: {
    telegram: "https://t.me/kimyolab_uz",
    instagram: "https://instagram.com/kimyolab_uz",
    youtube: "https://youtube.com/@kimyolab_uz",
  },
} as const;

export type PublicNavItem = {
  labelKey:
    | "home"
    | "features"
    | "forWhom"
    | "experiments"
    | "howItWorks"
    | "technology"
    | "tools"
    | "quizzes"
    | "schoolTrial"
    | "laboratory"
    | "courses"
    | "teachers"
    | "pricing";
  href: string;
};

export type FooterLink = {
  labelKey:
    | "features"
    | "tools"
    | "quizzes"
    | "lab"
    | "aiTutor"
    | "periodicTable"
    | "molecules"
    | "courses"
    | "teachers"
    | "schools"
    | "about"
    | "contact"
    | "faq"
    | "pricing"
    | "privacy"
    | "terms";
  href: string;
};

export const publicNavigation: PublicNavItem[] = [
  { labelKey: "tools", href: "/tools" },
  { labelKey: "quizzes", href: "/quizzes" },
  { labelKey: "features", href: "/#imkoniyatlar" },
  { labelKey: "forWhom", href: "/#kimlar-uchun" },
  { labelKey: "experiments", href: "/#tajribalar" },
  { labelKey: "howItWorks", href: "/#qanday-ishlaydi" },
  { labelKey: "technology", href: "/#texnologiya" },
  { labelKey: "schoolTrial", href: "/#maktab-sinovi" },
  { labelKey: "pricing", href: "/#narxlar" },
];

export const footerColumns: { titleKey: "platform" | "resources" | "company" | "legal"; links: FooterLink[] }[] = [
  {
    titleKey: "platform",
    links: [
      { labelKey: "tools", href: "/tools" },
      { labelKey: "quizzes", href: "/quizzes" },
      { labelKey: "features", href: "/features" },
      { labelKey: "lab", href: "/virtual-lab" },
      { labelKey: "aiTutor", href: "/ai-tutor" },
      { labelKey: "periodicTable", href: "/periodic-table" },
      { labelKey: "molecules", href: "/molecules" },
    ],
  },
  {
    titleKey: "resources",
    links: [
      { labelKey: "courses", href: "/courses" },
      { labelKey: "teachers", href: "/for-teachers" },
      { labelKey: "schools", href: "/for-schools" },
      { labelKey: "faq", href: "/faq" },
    ],
  },
  {
    titleKey: "company",
    links: [
      { labelKey: "about", href: "/about" },
      { labelKey: "contact", href: "/contact" },
      { labelKey: "pricing", href: "/pricing" },
    ],
  },
  {
    titleKey: "legal",
    links: [
      { labelKey: "privacy", href: "/privacy" },
      { labelKey: "terms", href: "/terms" },
    ],
  },
];
