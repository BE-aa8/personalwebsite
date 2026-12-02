/**
 * Album artwork for music entries, filled in from the Spotify link.
 *
 * Tracks that have a `spotify` URL but no `artwork` are looked up once via
 * Spotify's public oEmbed endpoint (no API key). Results are cached in
 * src/data/spotify-artwork.json — commit that file and the lookup never
 * repeats. If Spotify can't be reached, the build carries on and the track
 * shows the typeset placeholder instead.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CACHE_FILE = resolve(process.cwd(), 'src/data/spotify-artwork.json');
const ENDPOINT = 'https://open.spotify.com/oembed';
const TIMEOUT_MS = 5000;

type Cache = Record<string, { artwork: string }>;

/** open.spotify.com/track/ID?si=… → https://open.spotify.com/track/ID */
export function normaliseSpotifyUrl(url: string): string | undefined {
  try {
    const u = new URL(url);
    if (!u.hostname.endsWith('spotify.com')) return undefined;
    const m = u.pathname.match(/\/(track|album)\/([A-Za-z0-9]+)/);
    return m ? `https://open.spotify.com/${m[1]}/${m[2]}` : undefined;
  } catch {
    return undefined;
  }
}

function readCache(): Cache {
  try {
    return JSON.parse(readFileSync(CACHE_FILE, 'utf8'));
  } catch {
    return {};
  }
}

async function lookup(url: string, endpoint: string): Promise<string | undefined> {
  const res = await fetch(`${endpoint}?url=${encodeURIComponent(url)}`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = (await res.json()) as { thumbnail_url?: string };
  return json.thumbnail_url;
}

/**
 * Artwork URLs for the given Spotify links, keyed by the original link.
 * `endpoint` is overridable for tests.
 */
export async function getSpotifyArtwork(
  links: string[],
  endpoint = ENDPOINT,
): Promise<Map<string, string>> {
  const cache = readCache();
  const result = new Map<string, string>();
  const missing: { link: string; key: string }[] = [];

  for (const link of new Set(links)) {
    const key = normaliseSpotifyUrl(link);
    if (!key) continue;
    if (cache[key]) result.set(link, cache[key].artwork);
    else missing.push({ link, key });
  }
  if (missing.length === 0) return result;

  let added = 0;
  const failures: string[] = [];
  // A few at a time keeps it polite.
  for (let i = 0; i < missing.length; i += 4) {
    await Promise.all(
      missing.slice(i, i + 4).map(async ({ link, key }) => {
        try {
          const artwork = await lookup(key, endpoint);
          if (artwork) {
            cache[key] = { artwork };
            result.set(link, artwork);
            added++;
          }
        } catch (e) {
          failures.push(`${key} (${(e as Error).message})`);
        }
      }),
    );
  }

  if (added > 0) {
    const sorted = Object.fromEntries(Object.entries(cache).sort(([a], [b]) => a.localeCompare(b)));
    try {
      writeFileSync(CACHE_FILE, JSON.stringify(sorted, null, 2) + '\n');
    } catch {
      // Read-only build environments: the artwork is still used for this build.
    }
  }
  if (failures.length > 0) {
    console.warn(
      `[spotify] Couldn't fetch artwork for ${failures.length} track(s); showing placeholders instead.\n  ` +
        failures.join('\n  '),
    );
  }
  return result;
}
