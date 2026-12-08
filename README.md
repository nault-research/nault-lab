# Nault Lab website (work in progress)

An Astro static website for the Nault Lab, Department of Pharmacology and Toxicology, Michigan State University. It will eventually replace the Squarespace site at https://www.rancenault.com. **Nothing here touches the live site, the domain or the  DNS.**

## How it's published

Push to `main`. GitHub Actions validates, builds and publishes the site to GitHub Pages as a **preview** (`noindex`, crawlers blocked). You don't need Node on your computer. One-time setup: **Settings → Pages → Source → GitHub Actions**. See `docs/deployment.md` for the production switch to www.rancenault.com and the DNS steps.

Optional local preview (Node 22.12+): `npm install`, then `npm run dev`. Run the full checks with `npm run test`.

## What's here

- **Pages:** home, research (overview and theme pages), publications (filterable list and detail pages with BibTeX/RIS), people, Data & Tools, FAIR science, collaborations, news, accessibility, site map and 404.
- **Machine-readable files:** `/publications.json`, `/publications.bib`, `/research.json`, `/resources.json`, `/robots.txt`, `/sitemap-index.xml` and the experimental `/llms.txt`.
- **Checks:** `scripts/validate-content.mjs` and `scripts/check-dist.mjs`, both run in CI.
- **Docs:** `docs/content-guide.md` (how to edit), `docs/deployment.md`, `docs/seo-ai-discoverability.md`, `docs/image-inventory.md`, `docs/templates/` and `AGENTS.md`.

## Content status

The content folders are empty apart from a minimal PI record, which holds only the name, title and department from the MSU profile and is marked draft. Add research themes, publications, resources and news using `docs/templates/` (see `docs/content-guide.md`). Homepage text goes in `src/data/home.yaml`. The FAIR and collaborations pages are placeholders in `src/data/pages/`.

## Unverified details (left blank in `site.yaml`)

- ORCID, Google Scholar and GitHub URLs
- Lab email, phone number and room (MSU pages list both B403 and B439 Life Sciences)
- Search Console and Bing verification tokens
- Whether to allow AI model-training crawlers (`crawlers.aiTraining.allow`)

## Old URLs to preserve

`/home`, `/research`, `/people`, `/publications`, `/teamscience` and `/dataresources`. `/home`, `/teamscience` and `/dataresources` already redirect in `astro.config.mjs`.
