import { url } from './paths';

/** The three ways of looking at the same collection. */
export const VIEWS = [
  { key: 'timeline', label: 'Timeline', href: url('/') },
  { key: 'grid', label: 'Grid', href: url('/grid/') },
  { key: 'index', label: 'Index', href: url('/index/') },
] as const;

export type ViewKey = (typeof VIEWS)[number]['key'];
