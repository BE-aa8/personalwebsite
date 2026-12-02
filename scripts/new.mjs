#!/usr/bin/env node
/**
 * Start new entries from the templates in content/templates/.
 *
 *   npm run new -- month                 this month's music + update drafts
 *   npm run new -- <type> "<Title>"      one entry (project, music, photo, video, note)
 *
 * Files are created as drafts in content/entries/YYYY-MM/, and a matching
 * content/media/YYYY-MM/ folder is made for photos. Existing files are never
 * overwritten.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const TYPES = ['project', 'music', 'photo', 'video', 'note'];
const root = new URL('..', import.meta.url).pathname;
const [kind, ...rest] = process.argv.slice(2);

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const folder = `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
const monthName = now.toLocaleString('en-US', { month: 'long' });

const slug = (s) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

function create(type, title) {
  const template = readFileSync(join(root, 'content/templates', `${type}.md`), 'utf8');
  const body = template.replaceAll('{{title}}', title.replaceAll('"', '\\"')).replaceAll('{{date}}', date);
  const dir = join(root, 'content/entries', folder);
  mkdirSync(dir, { recursive: true });
  mkdirSync(join(root, 'content/media', folder), { recursive: true });
  const file = join(dir, `${slug(title)}.md`);
  if (existsSync(file)) {
    console.log(`  exists   content/entries/${folder}/${slug(title)}.md`);
    return;
  }
  writeFileSync(file, body);
  console.log(`  created  content/entries/${folder}/${slug(title)}.md`);
}

if (kind === 'month') {
  create('music', `Five songs, ${monthName}`);
  create('note', `${monthName} update`);
  console.log(`\nPhotos go in content/media/${folder}/. Untick "draft" on each entry when it's ready.`);
} else if (TYPES.includes(kind) && rest.length > 0) {
  create(kind, rest.join(' '));
} else {
  console.log('Usage:\n  npm run new -- month\n  npm run new -- <project|music|photo|video|note> "Title"');
  process.exit(kind ? 1 : 0);
}
