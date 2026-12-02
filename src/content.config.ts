import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { resolveImageProperty } from '~/lib/obsidian';

/**
 * One collection powers the whole site.
 *
 * Every Markdown file in content/entries/ is an entry. Frontmatter is kept
 * flat so it maps 1:1 onto Obsidian's Properties panel. Image paths are
 * relative to the entry file (e.g. `../media/2026-11/porch.jpg`), which is
 * also what Obsidian writes when you set the attachment folder to `media`.
 */

/**
 * Obsidian writes an untouched property as `key:` → null, and an untouched
 * list item as an object of nulls. Treat both as "not set" so a half-filled
 * template still builds; required fields still fail with a clear message.
 */
function dropBlanks(value: unknown): unknown {
  if (value === null || value === '') return undefined;
  if (Array.isArray(value)) {
    return value
      .map(dropBlanks)
      .filter((v) => v !== undefined && !(isPlainObject(v) && Object.keys(v).length === 0));
  }
  if (isPlainObject(value)) {
    return Object.fromEntries(
      Object.entries(value)
        .map(([k, v]) => [k, dropBlanks(v)] as const)
        .filter(([, v]) => v !== undefined),
    );
  }
  return value;
}

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && Object.getPrototypeOf(v) === Object.prototype;

/**
 * Image properties may be written Obsidian-style (`[[porch.jpg]]`) or as plain
 * filenames; resolve them to paths Astro can load. Gallery images may also be a
 * plain list of links instead of { src, alt, caption } objects.
 */
function resolveImages(value: unknown): unknown {
  if (!isPlainObject(value)) return value;
  const data = { ...value };
  if (data.cover !== undefined) data.cover = resolveImageProperty(data.cover);
  if (Array.isArray(data.images)) {
    data.images = data.images.map((img, i) =>
      typeof img === 'string'
        ? { src: resolveImageProperty(img), alt: `Photograph ${i + 1} from “${String(data.title ?? '')}”` }
        : isPlainObject(img)
          ? { ...img, src: resolveImageProperty(img.src) }
          : img,
    );
  }
  if (Array.isArray(data.tracks)) {
    data.tracks = data.tracks.map((t) =>
      isPlainObject(t) && t.artwork !== undefined ? { ...t, artwork: resolveImageProperty(t.artwork) } : t,
    );
  }
  return data;
}

export const ENTRY_TYPES = ['project', 'music', 'photo', 'video', 'note'] as const;
export type EntryType = (typeof ENTRY_TYPES)[number];

const entries = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './content/entries' }),
  schema: ({ image }) => {
    const link = z.object({
      label: z.string(),
      url: z.url(),
    });

    const picture = z.object({
      src: image(),
      alt: z.string(),
      caption: z.string().optional(),
    });

    const track = z.object({
      title: z.string(),
      artist: z.string(),
      album: z.string().optional(),
      /** Local file (../media/…) or a remote URL. */
      artwork: z.union([image(), z.url()]).optional(),
      spotify: z.url().optional(),
      note: z.string().optional(),
    });

    const fields = z
      .object({
        // ─── Every entry ─────────────────────────────────────────────
        title: z.string(),
        type: z.enum(ENTRY_TYPES),
        /** Stored internally; drives ordering and numbering. */
        date: z.coerce.date(),
        /** One or two sentences. Required once the entry isn't a draft. */
        summary: z.string().default(''),

        cover: image().optional(),
        coverAlt: z.string().optional(),
        /** Optional background tone shown behind/around the image, e.g. "#d9cbb4". */
        tone: z
          .string()
          .regex(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
          .optional(),

        links: z.array(link).default([]),
        tags: z.array(z.string()).default([]),

        /** Gets a larger treatment in the timeline. */
        featured: z.boolean().default(false),
        /** Hidden from the built site but still numbered locally in dev. */
        draft: z.boolean().default(false),
        /** Optional fixed address. By default it comes from the title. */
        slug: z.string().optional(),
        /** Marks placeholder/sample content so it is never mistaken for the real thing. */
        sample: z.boolean().default(false),

        // ─── Projects ────────────────────────────────────────────────
        /** Who it was made for, e.g. "Ryan". Renders as "for Ryan". */
        for: z.string().optional(),
        role: z.string().optional(),
        stack: z.array(z.string()).default([]),
        credits: z.array(z.string()).default([]),
        status: z.enum(['live', 'in progress', 'archived', 'retired']).optional(),

        // ─── Music ───────────────────────────────────────────────────
        tracks: z.array(track).default([]),

        // ─── Photo ───────────────────────────────────────────────────
        location: z.string().optional(),
        images: z.array(picture).default([]),

        // ─── Video ───────────────────────────────────────────────────
        youtube: z.url().optional(),
      })
      .superRefine((data, ctx) => {
        if (data.cover && !data.coverAlt) {
          ctx.addIssue({
            code: 'custom',
            path: ['coverAlt'],
            message: 'Add `coverAlt` describing the cover image (used by screen readers).',
          });
        }
        // Drafts may be unfinished; only completed entries must be whole.
        if (data.draft) return;
        if (!data.summary.trim()) {
          ctx.addIssue({ code: 'custom', path: ['summary'], message: 'Add a one- or two-sentence `summary`.' });
        }
        if (data.type === 'music' && data.tracks.length === 0) {
          ctx.addIssue({
            code: 'custom',
            path: ['tracks'],
            message: 'Music entries need at least one track.',
          });
        }
        if (data.type === 'video' && !data.youtube) {
          ctx.addIssue({
            code: 'custom',
            path: ['youtube'],
            message: 'Video entries need a `youtube` URL.',
          });
        }
      });

    return z.preprocess((v) => resolveImages(dropBlanks(v)), fields);
  },
});

export const collections = { entries };
