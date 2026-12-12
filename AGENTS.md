# AGENTS.md — instructions for AI-assisted development

Read this first. Then load only the files the task needs. The map below tells you where things live.

## Map

| Task | Files |
| --- | --- |
| Add or edit content | `src/content/<collection>/*.md`, templates in `docs/templates/` |
| Site name, nav, profiles, contact, crawlers | `src/data/site.yaml` |
| Homepage text | `src/data/home.yaml` |
| Datasets, code, standards (Data & Tools) | `src/data/products.tsv` |
| FAIR and collaborations text | `src/data/pages/*.md` |
| Release look vs. template look | `templateMode` in `src/data/site.yaml` (see docs/content-guide.md) |
| Record fields and validation | `src/content.config.ts` |
| Colours, type, spacing | `src/styles/tokens.css` |
| Page templates | `src/pages/` |
| Reusable UI | `src/components/` |
| SEO, JSON-LD, citations, exports | `src/lib/` and `src/layouts/BaseLayout.astro` |
| Checks | `scripts/validate-content.mjs`, `scripts/check-dist.mjs` |

## Rules

1. **Never fabricate scientific information.** Don't invent publications, findings, people, funding, affiliations or identifiers. Take bibliographic data only from authoritative sources (DOI or PubMed) and record the source in a comment. Leave unknown values out.
2. **Never publish confidential material**, such as grant aims, unpublished results or internal records.
3. **Keep the review gate.** New or changed scientific text stays `review: draft` (or `summaryReview: draft`). Only the investigator sets `approved`. `templateMode: false` hides the review notices on the rendered site; it does not approve anything, and the production build still checks `review`.
4. **Keep pages static.** Primary content must be in the generated HTML. JavaScript may only enhance it.
5. **Keep it simple.** Reuse the existing components. Don't add React, Vue, a CMS, a database or new dependencies unless there is a clear requirement and the investigator agrees.
6. **Keep the visual identity.** Use the tokens in `tokens.css`. Avoid glow effects, glassmorphism, particle effects and stock or AI-generated imagery.
7. **Keep SEO and discoverability working.** Every page needs a unique title and description, a canonical URL, one `<h1>` and correct JSON-LD. Structured data must match what is visible on the page. Don't add hidden text or instructions aimed at AI systems.
8. **Maintain accessibility (WCAG 2.2 AA).** That means keyboard access, visible focus, alt text, enough contrast and respect for reduced motion.
9. **Preserve URLs.** Don't rename content files (the file name is the URL) or change routes without an approved migration plan. Add a redirect in `astro.config.mjs` if a URL must move.
10. **Don't touch production or the domain.** Don't change `DEPLOY_ENV=production`, the custom domain, DNS or GitHub Pages settings without explicit approval.
11. **Validate before finishing.** Run `npm run test` (content validation, type check, build and built-site checks). All of them must pass.
