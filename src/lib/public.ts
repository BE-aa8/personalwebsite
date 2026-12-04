import { getEntries } from './entries';

/**
 * Entries that should be announced to search engines and feed readers:
 * no drafts, and no clearly-labelled sample entries.
 */
export async function getPublicEntries() {
  return (await getEntries()).filter((e) => !e.data.draft && !e.data.sample);
}
