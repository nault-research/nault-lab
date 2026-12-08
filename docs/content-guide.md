# Content editing guide

Routine updates mean editing one Markdown file and pushing. You never need to touch the templates.

## Workflow

1. Copy a template from `docs/templates/` into the matching `src/content/<collection>/` folder.
2. Rename it. The file name is the permanent ID and URL, in lowercase with hyphens (e.g. `nault-2023-toxsci-zonation.md` → `/publications/nault-2023-toxsci-zonation/`).
3. Fill in the fields. Leave anything you're unsure of blank, or delete the line.
4. Commit and push. GitHub validates, builds and deploys automatically. If something is wrong, the **Actions** tab shows the error with the file name.

Optional local preview: run `npm install` once, then `npm run dev`.

## Tasks

| Task | What to do |
| --- | --- |
| **Add a publication** | `docs/templates/publication.md` → `src/content/publications/`. Only `title`, `authors`, `year`, `journal` and `type` are required. Set `featured: true` to show it on the homepage (the three newest featured ones appear). Link it to themes with `themes: [theme-id]`. |
| **Add a team member** | `docs/templates/person.md` → `src/content/people/`. Put a photo in `public/images/people/` and set `image.src`. For alumni, set `current: false`. |
| **Add or update a research theme** | `docs/templates/research-theme.md` → `src/content/research/`. The body text is Markdown. Publications, data and people link up automatically through IDs. |
| **Add a dataset or software** | `docs/templates/resource.md` → `src/content/resources/`. Link to the repository (GEO, Zenodo, GitHub…); don't upload data here. |
| **Post news** | `docs/templates/news.md` → `src/content/news/`. |
| **Edit homepage text** | `src/data/home.yaml` |
| **Edit FAIR or collaborations text** | `src/data/pages/fair-science.md`, `src/data/pages/collaborations.md` |
| **Change contact details or profiles** | `src/data/site.yaml` |

## Replacing an image placeholder

1. Save the image (WebP or JPEG, about 2000 px wide) in `public/images/`, e.g. `public/images/research/zonation-map.webp`.
2. In the record, add `src: /images/research/zonation-map.webp` under `image:` or `hero:`. Make sure `alt` describes the image, and add `caption` and `credit` if needed.
3. Keep the same `ratio`, so the layout doesn't shift.

The homepage hero and section images are set in `src/pages/index.astro`. Add `src="/images/…"` to the relevant `<SciImage>`.

## Review status

Every record has `review` (publications: `summaryReview`):

- `placeholder` — development stand-in; shows an amber notice
- `draft` — real but not yet approved; shows an amber notice
- `approved` — ready for the public site

The preview site shows everything, with the notices. A production build refuses to run while anything is unapproved.
