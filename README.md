# Andrew Aldrich — personal site

One running list of entries (projects, music, photographs, videos, notes) shown three ways: **Timeline**, **Grid** and **Index**. Static site built with [Astro](https://astro.build). No CMS, no backend.

## Run it

Requires Node 22.23.4 or newer.

```bash
npm install
npm run dev      # http://localhost:4321, drafts visible
npm run build    # production build into dist/
npm run preview  # serve the production build
npm run check    # type-check code and validate every entry
npm run check:links    # after a build: every internal link resolves
npm run new -- month   # start this month's drafts
npm run photos         # shrink new photos, strip location data
```

## Where things live

| Path | What it is |
| --- | --- |
| `content/` | **The Obsidian vault.** Open this folder in Obsidian. |
| `content/entries/` | One Markdown file per entry. This is the whole site's content. |
| `content/media/` | Photos, screenshots, album art. |
| `content/templates/` | Obsidian templates for each entry type (not published). |
| `src/config/site.ts` | Name, secondary brand, tagline, ID prefix, URL, footer links. |
| `src/content.config.ts` | The entry schema (what fields exist and what's required). |
| `src/styles/tokens.css` | Colours, type, spacing. |
| `/system/` | Unlisted styleguide page that renders the design tokens. |

Live at **https://be-aa8.github.io/personalwebsite/**, deployed by GitHub Pages on every push to `main`. See [`docs/DEPLOY.md`](docs/DEPLOY.md).

See [`docs/CONTENT.md`](docs/CONTENT.md) for the monthly routine and every field, and [`docs/DESIGN.md`](docs/DESIGN.md) for the design system.
