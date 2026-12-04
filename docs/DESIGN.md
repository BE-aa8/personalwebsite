# Design system

**Idea:** a printed index of a life in progress. Warm paper, black ink, one vermilion accent, fine rules, mono identifiers, an oversized condensed masthead.

## Type

| Role | Face | Use |
| --- | --- | --- |
| Display | Archivo (variable width 62–125, weight 100–900) | Masthead (condensed 800), titles, view nav |
| Text | Newsreader (variable weight) | Reading text, italics for asides and credits |
| Mono | IBM Plex Mono 400/500 | Entry IDs, dates, labels |

All fonts are self-hosted through Fontsource, so there are no third-party font requests.

Newsreader is loaded as its weight-only files (122 KB) rather than the optical-size ones (278 KB): it's only used at reading sizes, where the difference is barely visible. To switch back, change the two `newsreader/wght*.css` imports in `src/layouts/BaseLayout.astro` to `opsz.css` and `opsz-italic.css`. The masthead face is preloaded so the name doesn't reflow, and all CSS is inlined into each page (it's ~20 KB) to avoid a render-blocking request.

## Colour

Defined in `src/styles/tokens.css`, with a warm dark variant that follows the system setting.
Text pairs meet WCAG AA: `--ink-2` on paper is 6.6:1 and `--accent-ink` is 5.1:1. The raw `--accent` (3.9:1) is used only for large type and the live dot. `--ink-3` is for decoration only.

## Masthead fit

The name is sized to fill the column exactly: `font-size = container width / --fit`, where `--fit` is the name's measured width at 1em.
Current values: `6.3` on one line and `3.1` when stacked under 40rem. If the name or the masthead's font axes change, re-measure (render at any size, divide text width by font size).

## Plates (images)

`src/components/Plate.astro` is the only image treatment:

- `fit="contain"` (default) matts the image on a toned plate, so nothing is cropped.
- `fit="cover"` fills the frame.
- `ratio="auto"` keeps the image's own proportions.
- With no image, it renders a typographic card (entry code + type) with registration marks.

Images are converted to responsive WebP at build time and are never upscaled.
