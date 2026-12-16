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
| **Add keywords to publications** | Either add `keywords: [PFOS, hepatic zonation]` to the record, or add a row to `src/data/publication-keywords.tsv`: the publication ID, a **tab**, then keywords separated by semicolons (e.g. `nault-2023-toxsci\tPFOS; hepatic zonation`). You can edit the TSV in Excel, but save it as tab-delimited text. Both sources are merged. Keywords appear on the publication page and in its metadata, and feed the keyword filter on the Publications page. |
| **Move someone to former members** | In their file set `current: false` (keep their `role`), set `position` to what they did in the lab (e.g. "PhD student"), and optionally add `years: "2021–2025"` and `nowAt: "Postdoctoral fellow, University of X"`. They move from the cards to the "Former lab members" list. Photo and description are optional for former members. |
| **Add a collaboration** | `docs/templates/collaboration.md` → `src/content/collaborations/`. Front of the card: logo and name. Back: `description` and a "Visit website" link to `url`. Put logos in `public/images/collaborations/`. The intro text above the cards is in `src/data/pages/collaborations.md`. |
| **Record an award or honor** | Add it to the person's file: `awards:` then `- { title: "…", year: 2026 }`. To link it to a news post, add `news: <news-file-id>`; otherwise `url:` for an external page. It appears only on that person's profile, under "Honors", and only when the list isn't empty — nothing changes on the cards. |
| **Connect a news post to people** | In the news file, `people: [jaide-mickel, rance-nault]`. The post shows under "In the news" on their profiles, and their names link from the post. |
| **Add funding** | `docs/templates/funding.md` → `src/content/funding/`. `status: active` or `completed` decides "Current" or "Past". The acknowledgements text is in `src/data/pages/funding.md`. A publication can name a grant with `funding: ["NIEHS P42 ES004911"]`; it links to the grant record whose `award` matches. While there are no grant records and no acknowledgements text, the Funding page hides itself. |
| **Add lab-life photos** | Put photos in `public/images/lab-life/` and add entries (`src`, `alt`, optional `caption`, `date`, `wide`) to `src/data/lab-life.yaml`. Only post photos everyone in them is happy to share. |
| **Add a team member** | `docs/templates/person.md` → `src/content/people/`. Put a photo in `public/images/people/` and set `image.src`. For alumni, set `current: false`. |
| **Add or update a research theme** | `docs/templates/research-theme.md` → `src/content/research/`. The body text is Markdown. Publications, data and people link up automatically through IDs. |
| **Add datasets, code or standards (Data & Tools)** | Add a row to `src/data/products.tsv` (one row per product, tab-separated; edit in Excel and save as "Text (Tab delimited)"). Only rows with `status` = Public are published — never add embargoed or private products to the file. For GEO/SRA/MetaboLights/BioImage Archive just give the `accession`; for Zenodo/Dryad/figshare/Dataverse give the `doi`; the link is built automatically. Put PMIDs or DOIs in `publications` (separated by `;`): papers on this site are linked both ways (the product shows on the paper's page and on its themes); others link to PubMed/DOI. Excel tip: keep `released` as text (YYYY-MM-DD) — Excel likes to reformat dates. |
| **Add data or code for a paper** | In the publication file, replace `data: []` with one line per item, e.g. `- { type: dataset, repository: "GEO", accession: "GSE123456", url: "https://…", label: "snRNA-seq of mouse liver" }`. It appears on the paper's page under "Data and code availability", on Data & Tools (linked to the paper; shared datasets are listed once with all their papers), and in the site's structured data and exports. |
| **Add a standalone resource** | For something not tied to one paper (a lab tool, a data explorer, a standard): `docs/templates/resource.md` → `src/content/resources/`. Link to the repository; don't upload data here. |
| **Post news** | `docs/templates/news.md` → `src/content/news/`. The three newest appear in the homepage banner. The News page shows the four newest as cards, with older posts under "Show more". |
| **Edit homepage text or hero image** | `src/data/home.yaml`. The homepage is a single screen: headline, introduction and a banner with the three newest news posts. |
| **Edit FAIR or collaborations text** | `src/data/pages/fair-science.md`, `src/data/pages/collaborations.md` |
| **Change contact details or profiles** | `src/data/site.yaml` |

## Replacing an image placeholder

1. Save the image (WebP or JPEG, about 2000 px wide) in `public/images/`, e.g. `public/images/research/zonation-map.webp`.
2. In the record, add `src: /images/research/zonation-map.webp` under `image:` or `hero:`. Make sure `alt` describes the image, and add `caption` and `credit` if needed.
3. Keep the same `ratio`, so the layout doesn't shift.

The homepage background image is set with `hero.image` in `src/data/home.yaml`.

## Review status

Every record has `review` (publications: `summaryReview`):

- `placeholder` — development stand-in; shows an amber notice
- `draft` — real but not yet approved; shows an amber notice
- `approved` — ready for the public site

The preview site shows everything, with the notices. A production build refuses to run while anything is unapproved.

### Awards and honors

Add them under `awards:` in a person's file. Give `awarder` so the awarding body is named on the page, and either `news:` (a post on this site) or `url:` (an external announcement) so the award links back to its source. The Honors block is hidden for anyone with no awards.

### Recruiting

`recruiting` in `src/data/site.yaml` controls the "Opportunities" section at the bottom of the People page. It is currently `false`, so the section is hidden. Set it to `true` when you have a position open.

### Template mode

`templateMode` in `src/data/site.yaml` controls whether the site *looks* unfinished:

- `true` — shows the amber review notices, the "Development preview" banner and labelled image placeholders. Use this while writing content.
- `false` (current setting) — the release look: no notices, no banner, and empty images are plain tiles (portraits show the person's initials). Pages with nothing on them yet, such as Lab life and Funding, hide themselves and their links.

Template mode changes appearance only. `review:` still records what has been approved, and a production build still refuses to run while anything is unapproved.
