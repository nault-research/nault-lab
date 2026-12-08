#!/usr/bin/env node
/**
 * Content checks that Astro's schema validation does not cover:
 *   - identifier format and uniqueness across collections
 *   - cross-references (themes, publications, people, resources) resolve
 *   - duplicate DOIs / PMIDs
 *   - --production: every record must be approved (no draft/placeholder)
 *
 * Usage: node scripts/validate-content.mjs [--production]
 */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import { parse } from 'yaml';

const production = process.argv.includes('--production');
const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const contentDir = join(root, 'src', 'content');
const collections = ['research', 'publications', 'people', 'resources', 'news'];
const errors = [];
const warnings = [];

function readRecords(name) {
  const dir = join(contentDir, name);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const text = readFileSync(join(dir, f), 'utf8');
      const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      let data = {};
      if (!m) errors.push(`${name}/${f}: missing YAML front matter`);
      else {
        try { data = parse(m[1]) ?? {}; } catch (e) { errors.push(`${name}/${f}: invalid YAML — ${e.message}`); }
      }
      return { id: basename(f, '.md'), file: `${name}/${f}`, data };
    });
}

const db = Object.fromEntries(collections.map((c) => [c, readRecords(c)]));
const idsOf = (c) => new Set(db[c].map((r) => r.id));
const ids = Object.fromEntries(collections.map((c) => [c, idsOf(c)]));

// Identifier format
for (const c of collections) {
  for (const r of db[c]) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id)) errors.push(`${r.file}: file name must be lowercase-hyphenated (becomes the URL)`);
  }
}

// Cross-references
const refCheck = (r, field, target) => {
  for (const ref of [].concat(r.data[field] ?? [])) {
    if (ref && !ids[target].has(ref)) errors.push(`${r.file}: ${field} → "${ref}" does not exist in ${target}/`);
  }
};
for (const r of db.research) { refCheck(r, 'people', 'people'); refCheck(r, 'related', 'research'); }
for (const r of db.publications) {
  refCheck(r, 'themes', 'research');
  refCheck(r, 'datasets', 'resources');
  refCheck(r, 'software', 'resources');
  refCheck(r, 'preprint', 'publications');
  refCheck(r, 'publishedVersion', 'publications');
}
for (const r of db.people) refCheck(r, 'themes', 'research');
for (const r of db.resources) { refCheck(r, 'publications', 'publications'); refCheck(r, 'themes', 'research'); }
for (const r of db.news) refCheck(r, 'themes', 'research');

// Duplicate identifiers within publications
for (const key of ['doi', 'pmid', 'pmcid']) {
  const seen = new Map();
  for (const r of db.publications) {
    const v = r.data[key];
    if (!v) continue;
    const k = String(v).toLowerCase();
    if (seen.has(k)) errors.push(`${r.file}: duplicate ${key} "${v}" (also in ${seen.get(k)})`);
    else seen.set(k, r.file);
  }
}

// Keyword TSV: ids must exist, no duplicate rows, exactly two tab-separated columns
const kwPath = join(root, 'src', 'data', 'publication-keywords.tsv');
if (existsSync(kwPath)) {
  const seenKw = new Set();
  readFileSync(kwPath, 'utf8').split(/\r?\n/).forEach((line, i) => {
    if (!line.trim() || line.startsWith('#') || /^id\t/i.test(line)) return;
    const cols = line.split('\t');
    const where = `data/publication-keywords.tsv line ${i + 1}`;
    if (cols.length !== 2) { errors.push(`${where}: expected "id<TAB>keyword; keyword" (found ${cols.length} column(s) — check for spaces instead of a tab)`); return; }
    const id = cols[0].trim();
    if (!ids.publications.has(id)) errors.push(`${where}: no publication with id "${id}"`);
    if (seenKw.has(id)) errors.push(`${where}: "${id}" listed twice`);
    seenKw.add(id);
  });
}

// Site config: PI record should exist
const site = parse(readFileSync(join(root, 'src', 'data', 'site.yaml'), 'utf8'));
if (!ids.people.has(site.pi.id)) warnings.push(`site.yaml pi.id "${site.pi.id}" has no record in src/content/people/`);

// Review status
const pending = [];
for (const c of collections) {
  for (const r of db[c]) {
    const status = c === 'publications' ? r.data.summaryReview ?? 'draft' : r.data.review ?? 'draft';
    const hasSummary = c !== 'publications' || r.data.summary || (r.data.findings ?? []).length;
    if (status !== 'approved' && hasSummary) pending.push(`${r.file} (${status})`);
  }
}
for (const f of readdirSync(join(root, 'src', 'data', 'pages')).filter((f) => f.endsWith('.md'))) {
  const m = readFileSync(join(root, 'src', 'data', 'pages', f), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const status = (m && parse(m[1])?.review) ?? 'draft';
  if (status !== 'approved') pending.push(`data/pages/${f} (${status})`);
}
if (pending.length) {
  const msg = `${pending.length} item(s) not yet approved:\n    ${pending.join('\n    ')}`;
  (production ? errors : warnings).push(msg);
}

// Report
const counts = collections.map((c) => `${c}: ${db[c].length}`).join(', ');
console.log(`Content records — ${counts}`);
for (const w of warnings) console.warn(`  ⚠ ${w}`);
for (const e of errors) console.error(`  ✖ ${e}`);
if (errors.length) {
  console.error(`\nContent validation failed with ${errors.length} error(s).`);
  process.exit(1);
}
console.log(`Content validation passed${production ? ' (production rules)' : ''}.`);
