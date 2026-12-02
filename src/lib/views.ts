/** The three ways of looking at the same collection. */
export const VIEWS = [
  { key: 'timeline', label: 'Timeline', href: '/' },
  { key: 'grid', label: 'Grid', href: '/grid/' },
  { key: 'index', label: 'Index', href: '/index/' },
] as const;

export type ViewKey = (typeof VIEWS)[number]['key'];
