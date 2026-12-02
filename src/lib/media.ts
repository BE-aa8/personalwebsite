/**
 * Remote media helpers. Remote images are served straight from their CDN
 * (never downloaded at build time), so a flaky network can't break a deploy.
 */

/** Extracts the video id from any common YouTube URL shape. */
export function youtubeId(url: string): string | undefined {
  try {
    const u = new URL(url);
    if (u.hostname === 'youtu.be') return u.pathname.slice(1) || undefined;
    if (u.searchParams.has('v')) return u.searchParams.get('v') ?? undefined;
    const m = u.pathname.match(/\/(?:embed|shorts|live)\/([\w-]{6,})/);
    return m?.[1];
  } catch {
    return undefined;
  }
}

export type RemoteImage = { src: string; srcset?: string; width: number; height: number };

/**
 * YouTube thumbnail set. `hqdefault` always exists (letterboxed 4:3, so it is
 * shown cropped to 16:9); `maxresdefault` exists for most HD uploads. If the
 * large one is missing, the <img> falls back to `src` (see Plate).
 */
export function youtubeThumb(id: string): RemoteImage {
  const base = `https://i.ytimg.com/vi/${id}`;
  return {
    src: `${base}/hqdefault.jpg`,
    srcset: `${base}/mqdefault.jpg 320w, ${base}/hqdefault.jpg 480w, ${base}/maxresdefault.jpg 1280w`,
    width: 1280,
    height: 720,
  };
}

/** "rcpowerwashing.com" from "https://www.rcpowerwashing.com/about" */
export function displayHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
