import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { site } from './src/config/site';
import { obsidianMarkdown } from './src/lib/obsidian';

export default defineConfig({
  // The deploy workflow passes the real address; locally the site runs at /.
  site: process.env.SITE_URL || site.url,
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  // The whole stylesheet is ~20 KB; inlining it saves a render-blocking round trip.
  build: { inlineStylesheets: 'always' },
  markdown: {
    // Obsidian-flavoured Markdown: [[wikilinks]], ![[embeds]], ==highlights==, %%comments%%.
    processor: satteri({
      features: { wikilinks: true },
      mdastPlugins: [obsidianMarkdown as never],
    }),
  },
});
