/**
 * Obsidian compatibility.
 *
 * Lets entries be written the way Obsidian writes them:
 *   - image properties as `[[porch.jpg]]`, `![](media/porch.jpg)`, a bare
 *     filename, or a normal relative path
 *   - `![[porch.jpg]]` / `![[porch.jpg|alt text]]` embeds in the body
 *   - `[[Another note]]` links (rendered as plain text, never as broken links)
 *   - `==highlight==` and `%%hidden comment%%`
 *
 * Images are found by filename anywhere under content/media/, which matches
 * Obsidian's default "shortest path" linking.
 */
import { readdirSync, statSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = process.cwd();
const MEDIA_DIR = resolve(ROOT, 'content/media');

let index: { map: Map<string, string>; mtime: number } | undefined;

function walk(dir: string, out: string[] = []): string[] {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of names) {
    if (name.startsWith('.')) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

/** filename (lowercase) → absolute path. Rebuilt when the media folder changes. */
function mediaIndex(): Map<string, string> {
  let mtime = 0;
  try {
    mtime = statSync(MEDIA_DIR).mtimeMs;
  } catch {}
  if (!index || index.mtime !== mtime || import.meta.env?.DEV) {
    const map = new Map<string, string>();
    for (const file of walk(MEDIA_DIR)) {
      const key = basename(file).toLowerCase();
      if (!map.has(key)) map.set(key, file);
    }
    index = { map, mtime };
  }
  return index.map;
}

/** Absolute path of a media file by name or partial path, or undefined. */
export function findMedia(ref: string): string | undefined {
  return mediaIndex().get(basename(ref).toLowerCase());
}

/** Pulls the target out of `[[x.jpg|alt]]`, `![[x.jpg]]` or `![alt](x.jpg)`. */
export function unwrapLink(value: string): string {
  const v = value.trim();
  const wiki = v.match(/^!?\[\[([^\]|]+)(?:\|[^\]]*)?\]\]$/);
  if (wiki) return wiki[1].trim();
  const md = v.match(/^!?\[[^\]]*\]\(<?([^)>]+)>?\)$/);
  if (md) return decodeURI(md[1].trim());
  return v;
}

const isExternal = (v: string) => /^[a-z][a-z0-9+.-]*:/i.test(v);

/**
 * For frontmatter image fields. Returns something Astro's `image()` accepts:
 * an unchanged relative/remote path, or a project-root path (`/content/media/…`)
 * for a file found by name. Throws a readable error for a missing file.
 */
export function resolveImageProperty(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const target = unwrapLink(value);
  if (isExternal(target) || target.startsWith('.') || target.startsWith('/')) return target;

  const found = findMedia(target);
  if (!found) {
    throw new Error(`Image "${target}" was not found in content/media/. Check the filename.`);
  }
  return '/' + relative(ROOT, found).split(sep).join('/');
}

/* ── Body plugin for the Sätteri Markdown processor ────────────── */

type Ctx = {
  fileURL: URL | undefined;
  replaceNode: (node: unknown, next: unknown) => void;
};

/** Escape for the `html` nodes we emit around highlighted text. */
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const obsidianMarkdown = {
  name: 'obsidian-compat',

  image(node: { url: string; alt?: string | null; title?: string | null }, ctx: Ctx) {
    const url = decodeURI(node.url);
    if (isExternal(url) || url.startsWith('.') || url.startsWith('/')) return;
    const found = findMedia(url);
    if (!found || !ctx.fileURL) return;
    const fromDir = dirname(fileURLToPath(ctx.fileURL));
    let rel = relative(fromDir, found).split(sep).join('/');
    if (!rel.startsWith('.')) rel = `./${rel}`;
    // Obsidian uses the filename as alt text when none is given; that's not a description.
    const alt = node.alt && node.alt !== basename(url) ? node.alt : '';
    ctx.replaceNode(node, { type: 'image', url: rel, alt, title: node.title ?? null });
  },

  link(node: { url: string; children: unknown[] }, ctx: Ctx) {
    const url = node.url;
    if (isExternal(url) || url.startsWith('/') || url.startsWith('#')) return;
    // A link to another note in the vault: keep the words, drop the link.
    ctx.replaceNode(node, node.children);
  },

  text(node: { value: string }, ctx: Ctx) {
    const { value } = node;
    if (!value.includes('==') && !value.includes('%%')) return;
    const withoutComments = value.replace(/%%[\s\S]*?%%/g, '');
    const parts = withoutComments.split(/==([^=]+)==/);
    if (parts.length === 1 && withoutComments === value) return;

    const out: unknown[] = [];
    parts.forEach((part, i) => {
      if (!part) return;
      if (i % 2 === 1) out.push({ type: 'html', value: `<mark>${escapeHtml(part)}</mark>` });
      else out.push({ type: 'text', value: part });
    });
    ctx.replaceNode(node, out);
  },
};
