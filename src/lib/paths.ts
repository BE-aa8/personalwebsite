/**
 * Internal links. The site may be served from a sub-path (GitHub Pages
 * project sites live at /<repo>/), so every internal href goes through here.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** url('/grid/') → '/personalwebsite/grid/' when deployed under a sub-path. */
export function url(path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${clean}`;
}
