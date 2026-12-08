# SEO and AI discoverability

## What's implemented

| Feature | Where | Benefit |
| --- | --- | --- |
| Unique title, description, canonical URL, one `<h1>`, `lang`, landmarks | `BaseLayout.astro`, enforced by `check-dist.mjs` | Established search-engine practice |
| Open Graph and Twitter tags | `BaseLayout.astro` | Link previews on social media and in chat apps |
| XML sitemap, plus robots.txt referencing it | `@astrojs/sitemap`, `src/pages/robots.txt.ts` | Established |
| Breadcrumbs (visible and `BreadcrumbList`) | `Breadcrumbs.astro`, `jsonld.ts` | Established (rich results) |
| JSON-LD graph with stable `@id`s: WebSite, ResearchOrganization, Person, CollegeOrUniversity, ScholarlyArticle, Dataset, SoftwareSourceCode, DefinedTerm | `src/lib/jsonld.ts` | Established for entity understanding; effect on AI retrieval is uncertain |
| Highwire `citation_*` tags on publication pages | `publications/[slug]/index.astro` | Used by Google Scholar and reference managers; doesn't guarantee Scholar inclusion. The page states it is a summary, and the DOI is the version of record |
| BibTeX and RIS per publication; `/publications.bib` | `src/lib/citations.ts` | Established interoperability |
| `/publications.json`, `/research.json`, `/resources.json` | `src/lib/exports.ts` | Machine-readable; generated from the same records as the pages |
| Noindex and disallow-all on preview builds | `site.ts`, `robots.txt.ts` | Prevents duplicate-content indexing |
| `/llms.txt` (**experimental**) | `src/pages/llms.txt.ts` | Unproven; no major AI system is known to rely on it. Disable it with `llmsTxt: false` |

## Crawler policy (production robots.txt)

Configured under `crawlers` in `src/data/site.yaml`:

- **Search engines** (Googlebot, Bingbot, …): allowed.
- **AI search crawlers** (OAI-SearchBot, Claude-SearchBot, PerplexityBot): allowed. Blocking them removes the site from those products' search answers.
- **User-initiated fetchers** (ChatGPT-User, Claude-User, Perplexity-User): allowed. OpenAI and Perplexity say robots.txt may not apply to these.
- **Training crawlers** (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot): **your decision.** It is currently `null`, so no specific rule is written. Set it to `false` to opt out of model training; this doesn't affect search visibility.

Sources: Anthropic (support.claude.com/en/articles/8896518) and OpenAI (developers.openai.com/api/docs/bots) crawler documentation. Re-check these sources periodically, because agent names change.

## What we deliberately don't do

There's no hidden text, no instructions aimed at AI systems, no keyword stuffing and no structured data that isn't on the visible page. None of these tactics is guaranteed to improve AI retrieval or citation.
