# Content guide

Everything on the site comes from Markdown files in `content/entries/`. Add a file, push to GitHub, and the site rebuilds itself.

## Setting up Obsidian (once)

1. In Obsidian: **Open folder as vault** and pick `content/`.
2. The vault already ships settings: new notes go in `entries/`, pasted images go in `media/`, and **Templates** points at `templates/`.
3. Optional: install the community plugin **Obsidian Git** to commit and push from inside Obsidian. Set its custom base path to `..` because the vault is a subfolder of the repository.

## The monthly routine (~20 minutes)

1. **Photos:** drag them into `media/` (a subfolder per month keeps it tidy, e.g. `media/2026-12/`).
2. **New entry:** create a note in `entries/`, run *Templates: Insert template*, pick a type, then fill in the properties.
3. **Music:** one `music` entry per month with up to five `tracks`.
4. **Update:** one `note` entry with a few lines about the month.
5. **Feature something:** set `featured: true` to give it a bigger slot in the timeline.
6. Commit and push. The site rebuilds in about a minute.

Not ready to publish? Set `draft: true`. Drafts show in `npm run dev` but not on the live site.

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
| `summary` | yes | One or two sentences. |
| `cover` | no | Path relative to the entry, e.g. `../media/2026-12/porch.jpg` |
| `coverAlt` | if `cover` | Describe the image for screen readers. |
| `tone` | no | Background colour behind the image, e.g. `"#d8c9ad"` |
| `links` | no | List of `label` + `url` |
| `tags` | no | |
| `featured` | no | `true` gives a larger treatment |
| `draft` | no | `true` hides it from the live site |
| `sample` | no | Marks placeholder content |

Body text below the properties becomes the expanded content.

By type:

- **project:** `for` (renders "for Ryan"), `role`, `stack` (list), `credits` (list), `status` (`live`, `in progress`, `archived`, `retired`)
- **music:** `tracks` (each with `title`, `artist`, optional `album`, `artwork`, `spotify`, `note`)
- **photo:** `location`, `images` (each with `src`, `alt`, optional `caption`)
- **video:** `youtube` (required; the thumbnail is fetched automatically)

Blank properties are ignored, so you can leave unused template fields empty. A missing required field stops the build with a message naming the file and field.

## Sample content

Everything in `content/entries/samples/` is placeholder content marked `sample: true`. Delete the folder when real entries replace it.
