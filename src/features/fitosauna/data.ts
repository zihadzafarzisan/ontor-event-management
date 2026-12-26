export interface FitosaunaNavItem {
  id: string;
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

export interface FitosaunaBenefitCard {
  number: string;
  title: string;
  description: string;
  image: string;
  imagePosition?: string;
}

export interface FitosaunaVideoCard {
  number: string;
  title: string;
  description: string;
  side: "right" | "left";
}

export interface FitosaunaAccordionItem {
  number: string;
  label: string;
  headline: string;
  image: string;
  thumb: string;
}

export interface FitosaunaComparisonRow {
  feature: string;
  fitosauna: string;
  regular: string;
  infrared: string;
}

export interface FitosaunaCertItem {
  number: string;
  id: "ce" | "latvia" | "rohs";
  title: string;
  hoverCopy: string;
}

export interface FitosaunaTestimonial {
  number: string;
  quote: string;
  author: string;
  date: string;
  image: string;
  imagePosition?: string;
}

export const FITOSAUNA_NAV: FitosaunaNavItem[] = [
  { id: "main", label: "MAIN", href: "#top" },
  {
    id: "products",
    label: "PRODUCTS",
    href: "#benefits",
    children: [
      { label: "SAUNAS", href: "#benefits" },
      { label: "STEAM GENERATORS", href: "#therapy" },
      { label: "ESSENTIAL OILS", href: "#benefits" },
      { label: "ACCESSORIES", href: "#features" },
    ],
  },
  { id: "guide", label: "GUIDE", href: "#therapy" },
  { id: "about", label: "ABOUT", href: "#comparison" },
  {
    id: "faq",
    label: "FAQ",
    href: "#certifications",
    children: [
      { label: "FAQ", href: "#certifications" },
      { label: "PAYMENT AND DELIVERY", href: "#guarantee" },
    ],
  },
  { id: "blog", label: "BLOG", href: "#reviews" },
  { id: "contact", label: "CONTACT US", href: "#footer" },
];

export const FITOSAUNA_LANGUAGES = ["EN", "LV", "RU"] as const;

export const FITOSAUNA_BENEFITS: FitosaunaBenefitCard[] = [
  {
    number: "01",
    title: "Relaxation",
    description: "Feel tension melt away after each session and enjoy a calmer body",
    image: "/fitosauna/benefit-relax.jpg",
    imagePosition: "center 35%",
  },
  {
    number: "02",
    title: "Sleep",
    description: "More quality sleep over time",
    image: "/fitosauna/benefit-sleep.jpg",
    imagePosition: "center 28%",
  },
  {
    number: "03",
    title: "Recovery",
    description: "Less muscle tension and stiffness",
    image: "/fitosauna/studio-scrub.jpg",
    imagePosition: "center 48%",
  },
  {
    number: "04",
    title: "Mind clarity",
    description: "Recharge your mind and enjoy mental calm",
    image: "/fitosauna/sanctuary-relax.jpg",
    imagePosition: "75% 30%",
  },
  {
    number: "05",
    title: "Easy routine",
    description: "A wellness habit that is simple to maintain",
    image: "/fitosauna/accordion-living.jpg",
    imagePosition: "center 42%",
  },
  {
    number: "06",
    title: "Aromatherapy",
    description: "Reach extra relaxation with essential oils",
    image: "/fitosauna/benefit-aroma.jpg",
    imagePosition: "center center",
  },
  {
    number: "07",
    title: "Trusted therapy",
    description: "Used in Eastern medicine for over 3,000 years",
    image: "/fitosauna/cta-spa.jpg",
    imagePosition: "65% 45%",
  },
];

export const FITOSAUNA_VIDEO_CARDS: FitosaunaVideoCard[] = [
  {
    number: "01",
    title: "Adjustable heat",
    description:
      "Moist steam delivers a range of heat, from gentle warmth to intense temperatures. Most users find 45°C comfortable, and with 99% humidity, the heat feels strong yet easy to relax and breathe.",
    side: "right",
  },
  {
    number: "02",
    title: "Breathe easy",
    description:
      "The head-out design keeps your breathing comfortable, making it easy to avoid heat-induced stress or dizziness and stay clear-headed during every sauna session.",
    side: "left",
  },
];

export const FITOSAUNA_ACCORDION_ITEMS: FitosaunaAccordionItem[] = [
  {
    number: "01",
    label: "MINIMAL FOOTPRINT",
    headline: "Less than 1 m² - fits a living room, a bedroom, or even a large bathroom",
    image: "/fitosauna/accordion-living.jpg",
    thumb: "/fitosauna/footer-living.jpg",
  },
  {
    number: "02",
    label: "PLUG & PLAY INSTALLATION",
    headline: "No plumbing or ventilation needed - simply plug into a standard socket",
    image: "/fitosauna/studio-scrub.jpg",
    thumb: "/fitosauna/hero-barrel.jpg",
  },
  {
    number: "03",
    label: "LOW ENERGY USE",
    headline: "Standard electrical outlet, yet consumes less electricity than a kettle",
    image: "/fitosauna/hero-barrel.jpg",
    thumb: "/fitosauna/benefit-aroma.jpg",
  },
  {
    number: "04",
    label: "DISCREET PRESENCE",
    headline: "Quiet and self-contained, crafted to blend into calm residential interiors",
    image: "/fitosauna/cta-spa.jpg",
    thumb: "/fitosauna/sanctuary-relax.jpg",
  },
  {
    number: "05",
    label: "FLEXIBLE COMFORT",
    headline: "Adjustable bench height and seat position for every body type",
    image: "/fitosauna/benefit-sleep.jpg",
    thumb: "/fitosauna/benefit-relax.jpg",
  },
];

export const FITOSAUNA_COMPARISON: FitosaunaComparisonRow[] = [
  {
    feature: "WARM-UP TIME",
    fitosauna: "LESS THAN 15 MINUTES",
    regular: "AT LEAST AN HOUR",
    infrared: "AROUND 30 MINUTES",
  },
  {
    feature: "HUMIDITY",
    fitosauna: "(80–100%), WET AIR",
    regular: "(10–20%), DRY AIR",
    infrared: "(20–30%), DRY AIR",
  },
  {
    feature: "AROMATHERAPY",
    fitosauna: "SUPPORTS",
    regular: "NO BUILT-IN",
    infrared: "NO BUILT-IN",
  },
  {
    feature: "SPACE & MOBILITY",
    fitosauna: "MOVABLE, FITS IN JUST 1 M²",
    regular: "NON-MOVABLE, NEEDS 4+ M²",
    infrared: "SEMI-PERMANENT, NEEDS 1.5 M²",
  },
];

export const FITOSAUNA_CERTS: FitosaunaCertItem[] = [
  {
    number: "01",
    id: "ce",
    title: "CE Conformite Europeenne",
    hoverCopy:
      "Meets EU health, safety, and environmental requirements, guaranteeing safe use and environmental responsibility.",
  },
  {
    number: "02",
    id: "latvia",
    title: "Handmade in Latvia",
    hoverCopy:
      "Individually handcrafted in Latvia by experienced sauna craftsmen. Each unit is made with care, precision, and highest-grade materials for lasting quality and durability.",
  },
  {
    number: "03",
    id: "rohs",
    title: "RoHS Compliant",
    hoverCopy:
      "Fully compliant with EU RoHS standards, confirming that the products are manufactured without restricted hazardous substances and meet strict environmental and safety requirements.",
  },
];

export const FITOSAUNA_TESTIMONIALS: FitosaunaTestimonial[] = [
  {
    number: "01",
    quote:
      "I bought myself as a present for my birthday, but my husband was very skeptical because of the electricity prices, but as a result, he is also delighted, because the Fitosauna steam sauna consumes less electricity than a washing machine! And my husband says that he has also noticed that his health improves noticeably when he uses the sauna regularly.",
    author: "OLGA BELMANE",
    date: "08.02.2026",
    image: "/fitosauna/testimonial-portrait.jpg",
    imagePosition: "center 20%",
  },
  {
    number: "02",
    quote:
      "After long workdays at my desk, twenty minutes in warm herbal steam clears shoulder tension faster than anything else I have tried. Keeping my head outside in cool room air means I never feel dizzy or exhausted afterward.",
    author: "VIESTURS RIDINS",
    date: "08.02.2026",
    image: "/fitosauna/benefit-relax.jpg",
    imagePosition: "center 35%",
  },
  {
    number: "03",
    quote:
      "The thermo-aspen craftsmanship looks like a piece of architectural furniture in our bedroom corner. Setup took ten minutes without drilling a single hole, and eucalyptus steam has become our favorite Sunday ritual.",
    author: "LEINA MARKEVICA",
    date: "17.02.2026",
    image: "/fitosauna/benefit-sleep.jpg",
    imagePosition: "center 25%",
  },
  {
    number: "04",
    quote:
      "Heating up in under 15 minutes changed everything. With a traditional sauna I rarely had two hours to wait, whereas now I use Fitosauna three evenings a week after running and my leg recovery is noticeably quicker.",
    author: "ILGVARS RIBUSHS",
    date: "17.02.2026",
    image: "/fitosauna/studio-scrub.jpg",
    imagePosition: "center 40%",
  },
  {
    number: "05",
    quote:
      "We live in a Riga apartment with zero extra renovation space. Fitosauna slid cleanly into less than one square meter beside our wardrobe, runs quietly, and leaves zero moisture on the surrounding walls.",
    author: "JĀNIS PINKENS",
    date: "17.02.2026",
    image: "/fitosauna/accordion-living.jpg",
    imagePosition: "center 35%",
  },
  {
    number: "06",
    quote:
      "From consultation to delivery, the team answered every technical question clearly. The wood aroma, stainless steel bands, and solid lid latches feel built to last for decades.",
    author: "VITĀLIJS SPRŪGA",
    date: "17.02.2026",
    image: "/fitosauna/benefit-aroma.jpg",
    imagePosition: "center center",
  },
];

export const FITOSAUNA_GUARANTEE_POINTS = [
  "CHANGED YOUR MIND? WE'LL REFUND IT",
  "30-DAY MONEY GUARANTEE",
  "FULL PRICE REFUND & FREE RETURN SHIPPING",
];

export const FITOSAUNA_FOOTER_COMPANY = [
  { label: "HOMEPAGE", href: "#top" },
  { label: "PRODUCTS", href: "#benefits" },
  { label: "ABOUT US", href: "#comparison" },
  { label: "PAYMENT AND DELIVERY", href: "#guarantee" },
  { label: "BLOG", href: "#reviews" },
];

export const FITOSAUNA_FOOTER_SOCIAL = [
  { label: "INSTAGRAM", href: "https://www.instagram.com/fitosauna_europe/" },
  { label: "FACEBOOK", href: "https://www.facebook.com/" },
];
