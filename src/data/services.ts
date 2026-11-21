export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  fromPrice: string;
}

export const servicesData: ServiceItem[] = [
  {
    id: 'business-websites',
    title: 'Business websites',
    description: '1–5 page sites for local businesses, freelancers and startups.',
    fromPrice: 'from PKR 20,000',
  },
  {
    id: 'landing-pages',
    title: 'Landing pages',
    description: 'One focused page built to get enquiries.',
    fromPrice: 'from PKR 20,000',
  },
  {
    id: 'website-redesigns',
    title: 'Website redesigns',
    description: 'Outdated sites rebuilt cleaner and mobile-friendly.',
    fromPrice: 'from PKR 30,000',
  },
  {
    id: 'web-tools',
    title: 'Web tools',
    description: 'Calculators, quote estimators, booking pages, quizzes.',
    fromPrice: 'from PKR 45,000',
  },
  {
    id: 'brand-web',
    title: 'Brand + web',
    description: 'Logo, colour palette and website built together.',
    fromPrice: 'from PKR 80,000',
  },
  {
    id: 'care-plans',
    title: 'Care plans',
    description: 'Monthly maintenance, hosting checks and updates.',
    fromPrice: 'from PKR 5,000/mo',
  },
];
