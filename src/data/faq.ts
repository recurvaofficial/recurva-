export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export const faqData: FAQItem[] = [
  {
    id: 'timeline',
    question: 'How long does a project take?',
    answer: 'Launch: about 1 week. Build: 2–4 weeks, depending on pages and feedback speed.',
  },
  {
    id: 'code-ownership',
    question: 'Who owns the code?',
    answer: 'You do, after the final payment.',
  },
  {
    id: 'revisions',
    question: 'What if I need changes?',
    answer: 'Two revision rounds are included. Extra changes are quoted before we start.',
  },
  {
    id: 'payments',
    question: 'How do payments work?',
    answer: '50% to start, 50% on delivery.',
  },
  {
    id: 'hosting',
    question: 'Do you provide hosting?',
    answer: 'We set it up for you, and a care plan covers ongoing checks.',
  },
  {
    id: 'brand',
    question: 'Can you work with my existing brand?',
    answer: 'Yes. Send your logo and colours, or choose Brand + Build.',
  },
];
