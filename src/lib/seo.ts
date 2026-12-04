/**
 * Structured data (schema.org JSON-LD) and absolute-address helpers.
 * Only facts that are in the content files are stated — nothing is inferred.
 */
import { site, siteTitle } from '~/config/site';
import type { Entry } from './entries';
import { isoDate } from './format';
import { youtubeId, youtubeThumb } from './media';
import { url } from './paths';

/** Absolute URL for a site path, honouring the base path (e.g. /personalwebsite/). */
export function absolute(path: string, origin: URL | string | undefined): string {
  return new URL(url(path), origin).href;
}

/** Serialise for a <script type="application/ld+json"> without allowing `</script>` breakouts. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function person(origin: URL | string | undefined) {
  return {
    '@type': 'Person',
    '@id': `${absolute('/', origin)}#person`,
    name: site.owner,
    url: absolute('/', origin),
    ...(site.elsewhere.length ? { sameAs: site.elsewhere.map((l) => l.url) } : {}),
  };
}

export function homeSchema(origin: URL | string | undefined) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${absolute('/', origin)}#website`,
        name: siteTitle,
        description: site.descriptor,
        url: absolute('/', origin),
        inLanguage: site.locale,
        author: { '@id': `${absolute('/', origin)}#person` },
      },
      person(origin),
    ],
  };
}

const SCHEMA_TYPE: Record<Entry['data']['type'], string> = {
  project: 'CreativeWork',
  music: 'MusicPlaylist',
  photo: 'Photograph',
  video: 'VideoObject',
  note: 'BlogPosting',
};

export function entrySchema(entry: Entry, origin: URL | string | undefined, image?: string) {
  const d = entry.data;
  const pageUrl = absolute(`/${entry.slug}/`, origin);
  const videoId = d.type === 'video' && d.youtube ? youtubeId(d.youtube) : undefined;
  const imageUrl = image ? new URL(image, origin).href : undefined;

  const base: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': SCHEMA_TYPE[d.type],
    name: d.title,
    headline: d.title,
    description: d.summary,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    identifier: entry.code,
    datePublished: isoDate(d.date),
    inLanguage: site.locale,
    author: person(origin),
    isPartOf: { '@id': `${absolute('/', origin)}#website` },
  };
  if (imageUrl) base.image = imageUrl;
  if (d.tags.length) base.keywords = d.tags.join(', ');
  if (d.location) base.contentLocation = { '@type': 'Place', name: d.location };

  if (d.type === 'video' && videoId) {
    base.uploadDate = isoDate(d.date);
    base.thumbnailUrl = imageUrl ?? youtubeThumb(videoId).src;
    base.embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
    base.contentUrl = d.youtube;
  }

  if (d.type === 'music') {
    base.numTracks = d.tracks.length;
    base.track = d.tracks.map((t, i) => ({
      '@type': 'MusicRecording',
      position: i + 1,
      name: t.title,
      byArtist: { '@type': 'MusicGroup', name: t.artist },
      ...(t.album ? { inAlbum: { '@type': 'MusicAlbum', name: t.album } } : {}),
      ...(t.spotify ? { url: t.spotify } : {}),
    }));
  }

  if (d.type === 'project' && d.links[0]) base.sameAs = d.links.map((l) => l.url);

  return base;
}
