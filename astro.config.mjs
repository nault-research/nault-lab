// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

/**
 * Deployment environment
 *   development  – `npm run dev` (default)
 *   preview      – any deployed non-production build (e.g. GitHub Pages project URL)
 *   production   – the canonical site at the origin in src/data/site.yaml
 *
 * Only `production` builds are indexable. All others emit `noindex` and a
 * disallow-all robots.txt, so preview URLs never compete with the real site.
 */
const site = parse(readFileSync(new URL('./src/data/site.yaml', import.meta.url), 'utf8'));
const DEPLOY_ENV = process.env.DEPLOY_ENV || 'development';

// Where this particular build will be served from (defaults to the canonical origin).
const SITE_URL = process.env.SITE_URL || site.origin;
// Sub-path for GitHub Pages project sites, e.g. "/nault-lab". Root by default.
const BASE_PATH = process.env.BASE_PATH || '/';

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Preserve paths from the previous Squarespace site (see docs/migration.md).
  // GitHub Pages cannot send HTTP 301s, so Astro emits static HTML pages with
  // <meta http-equiv="refresh"> and a canonical link to the new location.
  redirects: {
    '/home': '/',
    '/teamscience': '/collaborations/',
    '/dataresources': '/data-tools/',
  },
  integrations: [
    sitemap({
      // The sitemap always lists canonical production URLs and excludes
      // redirect stubs and the 404 page.
      filter: (page) =>
        !/\/(home|teamscience|dataresources|404)\/?$/.test(new URL(page).pathname),
      serialize: (item) => {
        const u = new URL(item.url);
        const base = BASE_PATH.replace(/\/$/, '');
        const path = base && u.pathname.startsWith(base) ? u.pathname.slice(base.length) || '/' : u.pathname;
        return { ...item, url: new URL(path, site.origin).href };
      },
    }),
  ],
  vite: {
    define: {
      'import.meta.env.DEPLOY_ENV': JSON.stringify(DEPLOY_ENV),
    },
  },
});
