# Deployment

The site is published with **GitHub Pages** by the workflow in `.github/workflows/deploy.yml`.

- **Address:** https://be-aa8.github.io/personalwebsite/
- **Trigger:** every push to `main` (and manually from the Actions tab → *Deploy to GitHub Pages* → *Run workflow*)
- **Time:** about a minute from push to live

## One-time setup

1. Repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Make sure a `main` branch exists and is the default branch (Settings → General → Default branch).
3. Push to `main`. The Actions tab shows the build; the live address appears on the finished run.

## How the address works

GitHub tells the workflow the site's origin and sub-path (`/personalwebsite`), and the build prefixes every internal link with it. Locally (`npm run dev`) the site runs at `/`. Nothing needs editing if the address changes:

- **Shorter address:** rename the repository to `be-aa8.github.io` and the site moves to `https://be-aa8.github.io/` on the next deploy.
- **Custom domain later:** add it under Settings → Pages, and set `url` in `src/config/site.ts`.

## The repository is public

GitHub Pages is free for public repositories, so everything committed can be read by anyone, not just what the site shows:

- **Drafts** are visible in the repository even though the site hides them.
- **Photos** in `content/media/` can be downloaded at full size. Run `npm run photos` before committing; it removes GPS location and other metadata and shrinks the files. The published site strips metadata either way, but the repository copy keeps whatever you commit.
- Don't commit anything private. Removing a file later doesn't remove it from git history.
