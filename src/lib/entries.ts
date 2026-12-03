import { getCollection, type CollectionEntry } from 'astro:content';
import { site } from '~/config/site';
import type { EntryType } from '~/content.config';
import { getSpotifyArtwork } from './spotify';
import { url } from './paths';

/**
 * The data layer. Every view (timeline, grid, index) reads from here, so
 * numbering, ordering and filtering rules exist in exactly one place.
 */

export type Entry = CollectionEntry<'entries'> & {
  /** 1-based position in the collection, oldest first. */
  number: number;
  /** Display identifier, e.g. "L-007". */
  code: string;
  /** URL segment, from the title: /this-website/ */
  slug: string;
  /** Root-relative permalink. */
  href: string;
};

export const TYPE_LABELS: Record<EntryType, { singular: string; plural: string }> = {
  project: { singular: 'Project', plural: 'Projects' },
  music: { singular: 'Music', plural: 'Music' },
  photo: { singular: 'Photograph', plural: 'Photographs' },
  video: { singular: 'Video', plural: 'Videos' },
  note: { singular: 'Note', plural: 'Notes' },
};

export function formatCode(n: number): string {
  const { prefix, digits } = site.entryId;
  return `${prefix}-${String(n).padStart(digits, '0')}`;
}

let cache: Promise<Entry[]> | undefined;

/**
 * All published entries, newest first, each with an automatic identifier.
 *
 * Numbering is by date (oldest = L-001), ties broken by filename so the
 * order is stable between builds. Drafts are excluded from production builds;
 * in `astro dev` they appear so you can preview them.
 */
export function getEntries(): Promise<Entry[]> {
  // In dev, reload every time so edits show up immediately.
  if (import.meta.env.DEV) return load();
  cache ??= load();
  return cache;
}

async function load(): Promise<Entry[]> {
  const all = await getCollection('entries', ({ data }) => import.meta.env.DEV || !data.draft);

  await fillSpotifyArtwork(all);

  const chronological = all.sort(
    (a, b) => a.data.date.valueOf() - b.data.date.valueOf() || a.id.localeCompare(b.id),
  );

  const taken = new Set<string>(RESERVED_SLUGS);
  const numbered = chronological.map((entry, i) => {
    const slug = assignSlug(entry, taken);
    return { ...entry, number: i + 1, code: formatCode(i + 1), slug, href: url(`/${slug}/`) };
  });

  return numbered.reverse();
}

/** Tracks with a Spotify link but no artwork get the album cover from Spotify. */
async function fillSpotifyArtwork(entries: CollectionEntry<'entries'>[]): Promise<void> {
  const links = entries.flatMap((e) =>
    e.data.tracks.filter((t) => !t.artwork && t.spotify).map((t) => t.spotify!),
  );
  if (links.length === 0) return;
  const artwork = await getSpotifyArtwork(links);
  for (const e of entries) {
    for (const t of e.data.tracks) {
      if (!t.artwork && t.spotify && artwork.has(t.spotify)) t.artwork = artwork.get(t.spotify);
    }
  }
}

/** Top-level paths owned by the site itself. */
const RESERVED_SLUGS = ['grid', 'index', 'system', '404', 'entries', 'rss', 'feed', 'media', '_astro'];

export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Addresses come from the title. Entries are processed oldest first, so the
 * first "Five songs" keeps /five-songs/ and later ones get the month appended
 * (/five-songs-december-2026/). Adding a new entry never changes an existing
 * address. A `slug` set in frontmatter always wins, and must be unique.
 */
function assignSlug(entry: CollectionEntry<'entries'>, taken: Set<string>): string {
  const { data } = entry;

  if (data.slug) {
    const pinned = slugify(data.slug);
    if (taken.has(pinned)) {
      throw new Error(`Entry "${entry.id}": slug "${pinned}" is already used. Choose another \`slug\`.`);
    }
    taken.add(pinned);
    return pinned;
  }

  const base = slugify(data.title) || 'entry';
  const month = data.date.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' }).toLowerCase();
  const candidates = [base, `${base}-${month}-${data.date.getUTCFullYear()}`];

  let slug = candidates.find((c) => !taken.has(c));
  for (let n = 2; !slug; n++) {
    if (!taken.has(`${candidates[1]}-${n}`)) slug = `${candidates[1]}-${n}`;
  }
  taken.add(slug);
  return slug;
}

/** The entries either side of one in time. */
export async function getNeighbours(entry: Entry): Promise<{ newer?: Entry; older?: Entry }> {
  const all = await getEntries();
  const i = all.findIndex((e) => e.id === entry.id);
  return { newer: all[i - 1], older: all[i + 1] };
}

/** Entries of one type, newest first. */
export async function getEntriesByType(type: EntryType): Promise<Entry[]> {
  return (await getEntries()).filter((e) => e.data.type === type);
}

/** Types that actually have entries, in a fixed order — used to build filters. */
export async function getActiveTypes(): Promise<EntryType[]> {
  const present = new Set((await getEntries()).map((e) => e.data.type));
  return (Object.keys(TYPE_LABELS) as EntryType[]).filter((t) => present.has(t));
}

export type MonthGroup = {
  /** "2026-11" */
  key: string;
  /** First day of the month (UTC). */
  date: Date;
  entries: Entry[];
};

/** Groups newest-first entries into newest-first months. */
export function groupByMonth(entries: Entry[]): MonthGroup[] {
  const groups: MonthGroup[] = [];
  for (const entry of entries) {
    const d = entry.data.date;
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    let group = groups.at(-1);
    if (group?.key !== key) {
      group = { key, date: new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)), entries: [] };
      groups.push(group);
    }
    group.entries.push(entry);
  }
  return groups;
}
