/**
 * Site settings — the single source of truth for identity.
 *
 * Everything that might change about how the site names itself lives here.
 * Components read from this file; nothing below is repeated elsewhere.
 */

export const site = {
  /** Primary identity. Set in the masthead, titles and metadata. */
  owner: 'Andrew Aldrich',

  /**
   * Secondary brand name — undecided.
   * Leave as `null` and the masthead simply omits it. Set a string
   * (e.g. 'Field Notes') and it appears in the masthead, page titles and
   * social cards without any layout changes.
   */
  brand: null as string | null,

  /** Running tagline shown beside the masthead. */
  tagline: '(STILL RUNNING)',

  /** Plain description of what this place is. Used in the masthead and meta tags. */
  descriptor: 'Projects, music, photographs and notes, kept in one running list.',

  /**
   * Entry identifiers: `${prefix}-${number padded to digits}` → L-001.
   * Numbers are assigned automatically from the collection (oldest = 1).
   */
  entryId: {
    prefix: 'L',
    digits: 3,
  },

  /**
   * Production origin, used for canonical links and social cards. The
   * GitHub Pages workflow overrides this (and the /personalwebsite/ sub-path)
   * automatically, so it only needs changing for a custom domain.
   */
  url: 'https://be-aa8.github.io',

  locale: 'en-US',

  /**
   * Links shown in the footer. Add your YouTube channel, etc.
   * Left empty on purpose — no invented profiles.
   */
  elsewhere: [] as { label: string; url: string }[],
} as const;

/** "Andrew Aldrich" or "Andrew Aldrich — Brand" depending on whether a brand is set. */
export const siteTitle = site.brand ? `${site.owner} — ${site.brand}` : site.owner;
