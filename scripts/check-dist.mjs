#!/usr/bin/env node
/**
 * Checks the built site in dist/:
 *   - every page has <html lang>, one <h1>, a unique <title> and meta description
 *   - canonical URLs are absolute and on the production origin
 *   - JSON-LD blocks parse and declare @context
 *   - every <img> has an alt attribute
 *   - internal links resolve to built files
 *   - sitemap lists every indexable page
 *   - robots/noindex match the deployment environment
 *   - production: no development placeholders or draft notices
 *
 * Env: DEPLOY_ENV (default development), BASE_PATH (e.g. /nault-lab).
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { parse } from 'yaml';

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const dist = join(root, 'dist');
const env = process.env.DEPLOY_ENV || 'development';
const base = (process.env.BASE_PATH || '/').replace(/\/$/, '');
const site = parse(readFileSync(join(root, 'src', 'data', 'site.yaml'), 'utf8'));
const origin = site.origin.replace(/\/$/, '');
const errors = [];
const warnings = [];

if (!existsSync(dist)) { console.error('dist/ not found — run the build first.'); process.exit(1); }

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(dist);
const html = files.filter((f) => f.endsWith('.html'));
const rel = (f) => '/' + relative(dist, f).split(sep).join('/');
const pagePath = (f) => rel(f).replace(/index\.html$/, '');

const isRedirect = (s) => /http-equiv="refresh"/i.test(s);
const titles = new Map();
const descs = new Map();
const indexable = [];
let placeholderImages = 0;

for (const f of html) {
  const s = readFileSync(f, 'utf8');
  const p = pagePath(f);
  if (isRedirect(s)) continue;
  const tag = (re) => s.match(re)?.[1];

  if (!/<html[^>]*\blang="[a-z-]+"/i.test(s)) errors.push(`${p}: missing <html lang>`);
  const h1s = (s.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) errors.push(`${p}: expected exactly one <h1>, found ${h1s}`);

  const title = tag(/<title>([^<]*)<\/title>/);
  if (!title) errors.push(`${p}: missing <title>`);
  else if (titles.has(title)) errors.push(`${p}: duplicate <title> (also ${titles.get(title)})`);
  else titles.set(title, p);

  const desc = tag(/<meta name="description" content="([^"]*)"/);
  if (!desc) errors.push(`${p}: missing meta description`);
  else if (descs.has(desc) && p !== '/404.html') errors.push(`${p}: duplicate meta description (also ${descs.get(desc)})`);
  else descs.set(desc, p);

  const can = tag(/<link rel="canonical" href="([^"]*)"/);
  if (!can) errors.push(`${p}: missing canonical link`);
  else if (!can.startsWith(origin + '/')) errors.push(`${p}: canonical "${can}" is not on ${origin}`);

  for (const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const j = JSON.parse(m[1]);
      if (j['@context'] !== 'https://schema.org') errors.push(`${p}: JSON-LD without schema.org @context`);
    } catch (e) { errors.push(`${p}: invalid JSON-LD — ${e.message}`); }
  }

  for (const m of s.matchAll(/<img\b[^>]*>/g)) if (!/\balt=/.test(m[0])) errors.push(`${p}: <img> without alt`);
  placeholderImages += (s.match(/data-image-placeholder=/g) || []).length;

  const robots = tag(/<meta name="robots" content="([^"]*)"/) ?? '';
  if (env !== 'production' && !robots.includes('noindex')) errors.push(`${p}: ${env} build must be noindex`);
  if (env === 'production' && !robots.includes('noindex')) indexable.push(can);

  if (env === 'production' && /data-review="(draft|placeholder)"/.test(s)) errors.push(`${p}: unapproved content in a production build`);

  // Internal links
  for (const m of s.matchAll(/\shref="([^"#?]+)[^"]*"/g)) {
    const href = m[1];
    if (/^(https?:|mailto:|tel:|data:)/.test(href) || href.startsWith('//')) continue;
    if (!href.startsWith('/')) continue;
    let target = base && href.startsWith(base) ? href.slice(base.length) : href;
    const candidates = [target, target.replace(/\/$/, '') + '/index.html', target + '.html'];
    if (!candidates.some((c) => existsSync(join(dist, decodeURIComponent(c))) && statSync(join(dist, decodeURIComponent(c))).isFile())) {
      errors.push(`${p}: broken internal link ${href}`);
    }
  }
}

// Sitemap completeness (production only — preview pages are not indexable)
if (env === 'production') {
  const smFiles = files.filter((f) => /sitemap-\d+\.xml$/.test(f));
  const listed = new Set(smFiles.flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])));
  for (const u of indexable) if (!listed.has(u)) errors.push(`sitemap: missing ${u}`);
}

// robots.txt
const robotsTxt = existsSync(join(dist, 'robots.txt')) ? readFileSync(join(dist, 'robots.txt'), 'utf8') : '';
if (!robotsTxt) errors.push('robots.txt missing');
else if (env !== 'production' && !/Disallow: \/\s*$/m.test(robotsTxt)) errors.push(`robots.txt must disallow all in ${env} builds`);
else if (env === 'production' && !robotsTxt.includes('Sitemap:')) errors.push('robots.txt missing Sitemap reference');

// Exports parse
for (const f of ['publications.json', 'research.json', 'resources.json']) {
  try { JSON.parse(readFileSync(join(dist, f), 'utf8')); } catch (e) { errors.push(`${f}: ${e.message}`); }
}

if (placeholderImages) warnings.push(`${placeholderImages} image placeholder(s) still in use (see docs/image-inventory.md)`);

console.log(`Checked ${html.length} HTML files (${env} build).`);
for (const w of warnings) console.warn(`  ⚠ ${w}`);
for (const e of errors) console.error(`  ✖ ${e}`);
if (errors.length) { console.error(`\nBuild check failed with ${errors.length} error(s).`); process.exit(1); }
console.log('Build check passed.');
