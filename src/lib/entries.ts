import { getCollection, type CollectionEntry } from 'astro:content';
import { site } from '~/config/site';
import type { EntryType } from '~/content.config';

/**
 * The data layer. Every view (timeline, grid, index) reads from here, so
 * numbering, ordering and filtering rules exist in exactly one place.
 */

export type Entry = CollectionEntry<'entries'> & {
  /** 1-based position in the collection, oldest first. */
  number: number;
  /** Display identifier, e.g. "L-007". */
  code: string;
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
  cache ??= load();
  return cache;
}

async function load(): Promise<Entry[]> {
  const all = await getCollection('entries', ({ data }) => import.meta.env.DEV || !data.draft);

  const chronological = all.sort(
    (a, b) => a.data.date.valueOf() - b.data.date.valueOf() || a.id.localeCompare(b.id),
  );

  return chronological
    .map((entry, i) => ({ ...entry, number: i + 1, code: formatCode(i + 1) }))
    .reverse();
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
