# Content guide

Everything on the site comes from Markdown files in `content/entries/`. Add a file, push to GitHub, and the site rebuilds itself.

## Setting up Obsidian (once)

1. In Obsidian: **Open folder as vault** and pick `content/`.
2. The vault already ships settings: new notes go in `entries/`, pasted images go in `media/`, and **Templates** points at `templates/`.
3. Optional: install the community plugin **Obsidian Git** to commit and push from inside Obsidian. Set its custom base path to `..` because the vault is a subfolder of the repository.

## The monthly routine (~20 minutes)

**1. Start the month.** In Obsidian, make a new note in `entries/` named what the entry is called (e.g. *Five songs, December*), then run **Templates: Insert template** and pick the type. The title and date fill in automatically.
Or, from a terminal: `npm run new -- month` creates this month's music and update drafts in one go. `npm run new -- photo "Snow on the lake"` creates any single entry.

**2. Photos.** Drag them into the note or into `media/`. iPhone photos must be JPEG, not HEIC (Settings → Camera → Formats → Most Compatible, or export as JPEG).
Set an image property by linking it, e.g. `cover: "[[porch.jpg]]"`. Images are found by filename anywhere in `media/`.

**3. Music.** One `music` entry with up to five tracks. Each track needs `title`, `artist` and ideally `spotify`. **Paste the Spotify link and the album art is filled in for you.** Only add `artwork` to override it.

**4. Update.** A `note` with a few lines about the month. Write it like you'd say it.

**5. Feature or reorder.** `featured: true` gives an entry a bigger slot. Order is by `date`; change the date to move something.

**6. Publish.** New notes start as drafts. Untick **draft** on each one that's ready. Then, from the repository folder:

```bash
npm run photos   # shrink new photos and strip location data
git add -A && git commit -m "December" && git push
```

(or use the Obsidian Git plugin). The site rebuilds in about a minute.

Drafts show in `npm run dev` but never on the live site. A draft may be unfinished; a published entry must have a summary, and music needs at least one track.

## Writing in Obsidian

Obsidian syntax works on the site:

| You write | The site shows |
| --- | --- |
| `![[porch.jpg]]` | The photo, optimised |
| `![[porch.jpg\|A porch at dusk]]` | The photo, with that description for screen readers |
| `[[Another note]]` | The words "Another note" (not a link, so links never break) |
| `==important==` | Highlighted text |
| `%%private aside%%` | Nothing. It stays in your notes only |

## Photos and privacy

- Visitors only ever get resized copies. Originals in `media/` are never published.
- Every image the site serves has its metadata removed, including GPS location.
- `npm run photos` also strips metadata from the files in the repository and shrinks them to 2400px, which keeps the repository small. Run it before committing new photos.

## Identifiers (L-001, L-002, …)

Numbers are assigned automatically by date, oldest first. You never type them.
**One caveat:** adding an entry with a date *earlier* than existing ones renumbers everything after it. If identifiers need to be permanent, avoid backdating, or ask for the optional pinned-number feature.

## Fields

Every entry:

| Field | Required | Notes |
| --- | --- | --- |
| `title` | yes | |
| `type` | yes | `project`, `music`, `photo`, `video` or `note` |
| `date` | yes | `2026-12-02`. Controls order and numbering. Shown without the year in lists. |
| `summary` | yes* | One or two sentences. *Optional while `draft` is on. |
| `cover` | no | `"[[porch.jpg]]"`, a filename, or a relative path like `../media/2026-12/porch.jpg` |
| `coverAlt` | if `cover` | Describe the image for screen readers. |
| `tone` | no | Background colour behind the image, e.g. `"#d8c9ad"` |
| `links` | no | List of `label` + `url` |
| `tags` | no | |
| `featured` | no | `true` gives a larger treatment |
| `draft` | no | `true` hides it from the live site |
| `slug` | no | Fixes the page address. By default it comes from the title. |
| `sample` | no | Marks placeholder content |

Body text below the properties becomes the expanded content.

By type:

- **project:** `for` (renders "for Ryan"), `role`, `stack` (list), `credits` (list), `status` (`live`, `in progress`, `archived`, `retired`)
- **music:** `tracks` (each with `title`, `artist`, optional `album`, `artwork`, `spotify`, `note`). Artwork comes from the Spotify link automatically and is cached in `src/data/spotify-artwork.json`.
- **photo:** `location`, `images`: either a plain list of links (`- "[[a.jpg]]"`) or items with `src`, `alt` and optional `caption`.
- **video:** `youtube` (required). The thumbnail comes straight from YouTube; set `cover` to use your own instead.

Blank properties are ignored, so you can leave unused template fields empty. A missing required field stops the build with a message naming the file and field.

## Addresses

Each entry gets a page at an address made from its title, e.g. `/rc-power-washing/`.
If two entries share a title, the older one keeps the plain address and newer ones get the month added: `/five-songs-december-2026/`. Adding entries never changes an existing address.
**Renaming an entry changes its address.** If you want to rename something without breaking links, set `slug:` to the old address first.

## The three views

- **Timeline** (home): everything, newest first, grouped by month.
- **Grid:** pictures first. Songs with album art become their own tiles; notes and imageless entries become small typeset cards.
- **Index:** one line per entry, with year dividers. Click a row to expand it. The type filter on Grid and Index can be linked, e.g. `/index/?type=project`.

## How entries are laid out in the timeline

You don't choose layouts; they follow from what an entry has:

| Entry has… | Layout |
| --- | --- |
| No image (notes, unlinked projects) | Text-led: the summary is set large |
| A cover or photo | Image beside the text, alternating sides down the page. Portrait photos get a narrower column. |
| `type: video` or `featured: true` | Image across the full column, text beneath |
| `type: music` | Text beside a numbered tracklist |
| A link but no screenshot (projects) | The domain name typeset on a plate |

Photos are never cropped. Screenshots and video thumbnails sit in fixed 16:10 and 16:9 frames.

## Sample content

Everything in `content/entries/samples/` is placeholder content marked `sample: true`. Delete the folder when real entries replace it.
