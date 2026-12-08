# Deployment and migration

## Current setup: GitHub Pages preview

`.github/workflows/deploy.yml` runs on every push to `main`:

1. `npm ci` installs the exact versions in `package-lock.json`.
2. `npm run validate` checks IDs, cross-references and duplicate DOIs.
3. `npm run check` type-checks the code.
4. The site is built with `DEPLOY_ENV=preview`. The site address and sub-path come from GitHub automatically.
5. `npm run check:dist` checks titles, canonical URLs, JSON-LD, links, alt text and robots rules.
6. The site is published to `https://<username>.github.io/<repo>/`.

Pull requests run steps 1–5 but don't deploy.

**One-time setup:** in the repository, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.

Preview builds are `noindex`, and their robots.txt says `Disallow: /`, so they never compete with the real site in search. Canonical URLs always point to `https://www.rancenault.com`.

## Switching to production (needs investigator approval)

1. Approve all content (`review: approved`). `npm run build:production` refuses to build otherwise.
2. Fill in the verified values in `src/data/site.yaml`: email, ORCID, Scholar, GitHub and verification tokens. Decide `crawlers.aiTraining.allow`.
3. In `deploy.yml`, set `DEPLOY_ENV: production`, `SITE_URL: https://www.rancenault.com` and `BASE_PATH: /`.
4. Add `public/CNAME` containing `www.rancenault.com`.
5. In **Settings → Pages**, set the custom domain to `www.rancenault.com` and tick **Enforce HTTPS** once the certificate is issued.
6. **DNS (at the domain registrar, currently pointing to Squarespace):**
   - `www`: CNAME → `<username>.github.io`
   - apex `rancenault.com`: A records → 185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153 (check against GitHub's current documentation before changing)
   - Verify the domain under GitHub account settings → Pages to prevent takeover.
7. After DNS propagates, check that HTTPS works, that the old paths redirect, and that the sitemap loads. Then submit `https://www.rancenault.com/sitemap-index.xml` in Google Search Console and Bing Webmaster Tools.

**Rollback:** put the DNS records back to the Squarespace values. Keep the Squarespace site active until the new site has been stable for a few weeks.

## URL migration

| Old Squarespace URL | New URL | How |
| --- | --- | --- |
| `/` and `/home` | `/` | `/home` redirect page |
| `/research` | `/research/` | GitHub Pages adds the trailing slash |
| `/publications` | `/publications/` | same |
| `/people` | `/people/` | same |
| `/teamscience` | `/collaborations/` | redirect page |
| `/dataresources` | `/data-tools/` | redirect page |
| `/cart` | — | dropped (no e-commerce); falls through to the 404 page |

GitHub Pages can't send HTTP 301 redirects. Astro generates small HTML pages with a `meta refresh` and a canonical link to the new URL, which search engines treat as a permanent redirect. Add new redirects to `redirects` in `astro.config.mjs`.
