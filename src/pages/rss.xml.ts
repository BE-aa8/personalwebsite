import type { APIRoute } from 'astro';
import { site, siteTitle } from '~/config/site';
import { TYPE_LABELS } from '~/lib/entries';
import { getPublicEntries } from '~/lib/public';
import { absolute } from '~/lib/seo';

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** RSS 2.0 feed of every published entry, newest first. */
export const GET: APIRoute = async ({ site: origin }) => {
  const entries = (await getPublicEntries()).slice(0, 50);
  const home = absolute('/', origin);

  const items = entries
    .map((e) => {
      const link = absolute(`/${e.slug}/`, origin);
      return [
        '    <item>',
        `      <title>${escape(`${e.code} · ${e.data.title}`)}</title>`,
        `      <link>${link}</link>`,
        `      <guid isPermaLink="true">${link}</guid>`,
        `      <pubDate>${e.data.date.toUTCString()}</pubDate>`,
        `      <category>${escape(TYPE_LABELS[e.data.type].singular)}</category>`,
        `      <description>${escape(e.data.summary)}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(siteTitle)}</title>
    <link>${home}</link>
    <description>${escape(site.descriptor)}</description>
    <language>${site.locale.toLowerCase()}</language>
    <atom:link href="${absolute('/rss.xml', origin)}" rel="self" type="application/rss+xml" />
${entries[0] ? `    <lastBuildDate>${entries[0].data.date.toUTCString()}</lastBuildDate>\n` : ''}${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
