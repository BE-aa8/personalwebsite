import type { APIRoute } from 'astro';
import { getPublicEntries } from '~/lib/public';
import { isoDate } from '~/lib/format';
import { absolute } from '~/lib/seo';

export const GET: APIRoute = async ({ site }) => {
  const entries = await getPublicEntries();
  const latest = entries[0] ? isoDate(entries[0].data.date) : undefined;

  const views = ['/', '/grid/', '/index/'].map((path) => ({ loc: absolute(path, site), lastmod: latest }));
  const pages = entries.map((e) => ({ loc: absolute(`/${e.slug}/`, site), lastmod: isoDate(e.data.date) }));

  const body = [...views, ...pages]
    .map(
      ({ loc, lastmod }) =>
        `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`,
    )
    .join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
