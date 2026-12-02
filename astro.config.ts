import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import { site } from './src/config/site';
import { obsidianMarkdown } from './src/lib/obsidian';

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  markdown: {
    // Obsidian-flavoured Markdown: [[wikilinks]], ![[embeds]], ==highlights==, %%comments%%.
    processor: satteri({
      features: { wikilinks: true },
      mdastPlugins: [obsidianMarkdown as never],
    }),
  },
});
