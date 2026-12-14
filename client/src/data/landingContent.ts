export const LANDING_NAV_LINKS = [
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Features', href: '#features' },
  { label: 'Use cases', href: '#use-cases' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'FAQ', href: '#faq' },
] as const;

export const HERO_CONTENT = {
  badge: 'Live collaborative whiteboard',
  headlineLine1: 'One whiteboard.',
  headlineLine2Prefix: 'Everyone ',
  headlineLine2Highlight: 'connected.',
  description: 'Draw, talk and mark up PDFs together in one shared study room.',
  primaryCta: 'Create a free room',
  secondaryCta: 'Watch demo',
  supportingNote: 'Guests join free',
} as const;

export const DEMO_TABS = [
  { id: 'drawing', label: 'Live drawing' },
  { id: 'voice', label: 'Voice chat' },
  { id: 'pdf', label: 'PDF markup' },
  { id: 'fork', label: 'Private copy' },
] as const;

export type DemoTabId = (typeof DEMO_TABS)[number]['id'];
