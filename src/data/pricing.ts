export interface PricingTier {
  id: string;
  name: string;
  pkrPrice: number;
  usdPrice: number;
  priceSub: string;
  usdPriceSub: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

export const pricingTiers: PricingTier[] = [
  {
    id: 'launch',
    name: 'LAUNCH',
    pkrPrice: 20000,
    usdPrice: 750,
    priceSub: 'PKR · from',
    usdPriceSub: 'USD · from',
    description: 'One-page site, contact form, basic SEO',
    features: [
      'Single focused high-converting page',
      'Contact form & WhatsApp integration',
      'Basic SEO & metadata optimization',
      'Fully responsive & fast loading',
      '2 revision rounds included',
    ],
  },
  {
    id: 'build',
    name: 'BUILD',
    pkrPrice: 45000,
    usdPrice: 1800,
    priceSub: 'PKR · from',
    usdPriceSub: 'USD · from',
    description: 'Multi-page site or simple web tool',
    features: [
      '1–5 custom designed pages or tool',
      'Interactive components & calculators',
      'Speed optimization & clean markup',
      'Analytics & Formspree setup',
      '2 revision rounds included',
    ],
    highlighted: true,
  },
  {
    id: 'brand-build',
    name: 'BRAND + BUILD',
    pkrPrice: 80000,
    usdPrice: 3200,
    priceSub: 'PKR · from',
    usdPriceSub: 'USD · from',
    description: 'Logo, palette and website together',
    features: [
      'Complete brand identity & design tokens',
      'Full website architecture & custom build',
      'Interactive UI & scroll-motion polish',
      'Copy guidance & launch support',
      '2 revision rounds included',
    ],
  },
];

export const carePlanData = {
  name: 'CARE PLAN',
  pkrPrice: 5000,
  usdPrice: 30,
  pkrSub: 'PKR · per month',
  usdSub: 'USD · per month',
  description: 'Small edits, hosting checks, updates',
  features: 'Ongoing monitoring, backups, speed checks, and content tweaks.',
};

export const pricingNote = '50% to start, 50% on delivery. 2 revision rounds included.';
