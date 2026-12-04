#!/usr/bin/env node
/**
 * Checks every internal link and asset in the built site (dist/) points at a
 * file that exists. Run after `npm run build`; exits non-zero on any break.
 *
 *   npm run check:links
 *
 * Respects BASE_PATH (e.g. /personalwebsite) the same way the build does.
 * External links are not fetched — only reported as a count.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = 'dist';
const BASE = (process.env.BASE_PATH || '/').replace(/\/+$/, '');

if (!existsSync(DIST)) {
  console.error('No dist/ folder. Run `npm run build` first.');
  process.exit(1);
}

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p);
  }
})(DIST);

const ATTR = /\s(?:href|src|poster)="([^"]+)"|\ssrcset="([^"]+)"/g;
const broken = [];
let internal = 0;
let external = 0;

function resolveTarget(url, from) {
  let path = url.split('#')[0].split('?')[0];
  if (!path) return true; // same-page fragment
  if (!path.startsWith('/')) path = '/' + join(relative(DIST, from), '..', path);
  if (BASE && !path.startsWith(BASE + '/') && path !== BASE) return false;
  path = decodeURIComponent(path.slice(BASE.length) || '/');
  const target = join(DIST, path);
  return path.endsWith('/') ? existsSync(join(target, 'index.html')) : existsSync(target);
}

for (const file of files) {
  const html = readFileSync(file, 'utf8');
  for (const m of html.matchAll(ATTR)) {
    const urls = m[1] ? [m[1]] : m[2].split(',').map((s) => s.trim().split(/\s+/)[0]);
    for (const raw of urls) {
      const url = raw.replaceAll('&amp;', '&');
      if (/^(https?:)?\/\//.test(url)) { external++; continue; }
      if (/^(mailto|tel|data|javascript):/.test(url)) continue;
      internal++;
      if (!resolveTarget(url, file)) broken.push(`${relative(DIST, file)} → ${url}`);
    }
  }
}

if (broken.length) {
  console.error(`✗ ${broken.length} broken internal link(s):`);
  for (const b of [...new Set(broken)]) console.error('  ' + b);
  process.exit(1);
}
console.log(`✓ ${internal} internal links across ${files.length} pages resolve (${external} external links not checked).`);
