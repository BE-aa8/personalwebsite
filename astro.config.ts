import { defineConfig } from 'astro/config';
import { site } from './src/config/site';

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  image: {
    // YouTube thumbnails are pulled straight from YouTube so you never have to upload them.
    domains: ['i.ytimg.com'],
  },
  devToolbar: { enabled: false },
});
