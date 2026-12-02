import type { ImageMetadata } from 'astro';
import type { Entry } from './entries';
import { displayHost, youtubeId, youtubeThumb, type RemoteImage } from './media';
import type { PlateRatio } from '~/components/Plate.astro';

export type Visual = {
  src?: ImageMetadata | RemoteImage | string;
  alt: string;
  ratio: PlateRatio;
  fit: 'contain' | 'cover';
  /** Typeset text for imageless plates (e.g. a project's domain). */
  text?: string;
  orientation: 'landscape' | 'portrait' | 'square';
};

function orientationOf(w: number, h: number): Visual['orientation'] {
  const r = w / h;
  return r > 1.1 ? 'landscape' : r < 0.9 ? 'portrait' : 'square';
}

/**
 * The one image (or stand-in) that represents an entry in the timeline and grid.
 * Music is handled by its own artwork layout and returns undefined here.
 */
export function entryVisual(entry: Entry): Visual | undefined {
  const d = entry.data;

  const local = d.cover
    ? { src: d.cover, alt: d.coverAlt ?? '' }
    : d.images[0]
      ? { src: d.images[0].src, alt: d.images[0].alt }
      : undefined;

  if (local) {
    const orientation = orientationOf(local.src.width, local.src.height);
    if (d.type === 'photo') {
      // Photographs keep their own proportions: never cropped.
      return { ...local, ratio: 'auto', fit: 'contain', orientation };
    }
    if (d.type === 'video') return { ...local, ratio: '16/9', fit: 'cover', orientation: 'landscape' };
    return { ...local, ratio: '16/10', fit: 'contain', orientation: 'landscape' };
  }

  if (d.type === 'video' && d.youtube) {
    const id = youtubeId(d.youtube);
    if (id) {
      return {
        src: youtubeThumb(id),
        alt: `Thumbnail for “${d.title}”`,
        ratio: '16/9',
        fit: 'cover',
        orientation: 'landscape',
      };
    }
  }

  // A linked project without a screenshot gets its domain typeset on a plate.
  // Without a link there's nothing useful to set, so it falls back to a text layout.
  if (d.type === 'project' && d.links[0]) {
    return {
      alt: '',
      ratio: '16/10',
      fit: 'contain',
      text: displayHost(d.links[0].url),
      orientation: 'landscape',
    };
  }

  if (d.type === 'photo') {
    return { alt: '', ratio: '4/5', fit: 'contain', orientation: 'portrait' };
  }

  return undefined;
}
