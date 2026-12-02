#!/usr/bin/env node
/**
 * Prepare photos in content/media/ before committing:
 *   - shrinks anything over 2400px on the long edge (the site never needs more)
 *   - applies the camera's rotation and strips metadata, including GPS location
 *   - flags HEIC files, which need exporting as JPEG first
 *
 *   npm run photos
 *
 * Safe to run repeatedly: already-prepared images are left untouched.
 */
import { readdirSync, renameSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import sharp from 'sharp';

const LONG_EDGE = 2400;
const root = new URL('..', import.meta.url).pathname;
const mediaDir = join(root, 'content/media');

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    if (name.startsWith('.')) return [];
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

let saved = 0;
let changed = 0;

for (const file of walk(mediaDir)) {
  const ext = extname(file).toLowerCase();
  const rel = relative(root, file);

  if (ext === '.heic' || ext === '.heif') {
    console.log(`  ! ${rel}: HEIC isn't supported. Export it as JPEG first.`);
    continue;
  }
  if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) continue;

  const meta = await sharp(file).metadata();
  const longEdge = Math.max(meta.width ?? 0, meta.height ?? 0);
  const hasMeta = Boolean(meta.exif || meta.xmp || meta.iptc);
  if (longEdge <= LONG_EDGE && !hasMeta) continue;

  const before = statSync(file).size;
  let img = sharp(file)
    .rotate()
    .resize({ width: LONG_EDGE, height: LONG_EDGE, fit: 'inside', withoutEnlargement: true });
  img =
    ext === '.png'
      ? img.png()
      : ext === '.webp'
        ? img.webp({ quality: 88 })
        : img.jpeg({ quality: 86, mozjpeg: true });
  await img.toFile(`${file}.tmp`);
  renameSync(`${file}.tmp`, file);

  const after = statSync(file).size;
  saved += before - after;
  changed++;
  console.log(
    `  ✓ ${rel}: ${longEdge}px → ≤${LONG_EDGE}px, metadata removed, ` +
      `${(before / 1e6).toFixed(1)} MB → ${(after / 1e6).toFixed(1)} MB`,
  );
}

console.log(
  changed
    ? `\n${changed} photo(s) prepared, ${(saved / 1e6).toFixed(1)} MB saved.`
    : 'All photos are already prepared.',
);
