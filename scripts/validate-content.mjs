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
const collections = ['research', 'publications', 'people', 'resources', 'news', 'collaborations', 'funding'];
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
for (const r of db.news) { refCheck(r, 'themes', 'research'); refCheck(r, 'people', 'people'); }
for (const r of db.funding) refCheck(r, 'collaboration', 'collaborations');
// Publication funding: funding ids or award numbers; unmatched ones are shown as plain text.
const normGrant = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
for (const r of db.publications) {
  for (const ref of [].concat(r.data.funding ?? [])) {
    const n = normGrant(ref);
    const hit = db.funding.some((g) => normGrant(g.id) === n || (g.data.award && normGrant(g.data.award).length >= 5 && n.includes(normGrant(g.data.award))));
    if (!hit) warnings.push(`${r.file}: funding "${ref}" matches no record in funding/ (shown as plain text until one with that award number exists)`);
  }
}

// Unknown front-matter fields are silently dropped by the site, so flag them (usually a typo).
{
  const config = readFileSync(join(root, 'src/content.config.ts'), 'utf8');
  for (const c of collections) {
    const block = config.match(new RegExp(`const ${c} = defineCollection\\(\\{([\\s\\S]*?)\\n\\}\\);`));
    if (!block) continue;
    const known = new Set([...block[1].matchAll(/^ {4}(\w+)\s*[:,]/gm)].map((m) => m[1]));
    if (known.size < 3) continue;
    for (const r of db[c]) {
      for (const k of Object.keys(r.data ?? {})) if (!known.has(k)) warnings.push(`${r.file}: unknown field "${k}" is ignored by the site`);
    }
  }
}

for (const r of db.people) for (const a of r.data.awards ?? []) if (a.news && !ids.news.has(a.news)) errors.push(`${r.file}: award "${a.title}" → news "${a.news}" does not exist in news/`);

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

// Products TSV (Data & Tools)
const prodPath = join(root, 'src', 'data', 'products.tsv');
if (existsSync(prodPath)) {
  const COLS = ['name','type','repository','accession','doi','url','released','version','status','publications','keywords','description'];
  const STATUS = ['public','embargo','private','submitted','in preparation',''];
  const lines = readFileSync(prodPath, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);
  let header = null;
  const seenProd = new Map();
  const pubIndex = new Map();
  for (const r of db.publications) {
    pubIndex.set(r.id, r.id);
    if (r.data.pmid) pubIndex.set(String(r.data.pmid), r.id);
    if (r.data.doi) pubIndex.set(String(r.data.doi).toLowerCase(), r.id);
  }
  const unmatched = new Set();
  let publicCount = 0;
  lines.forEach((line, i) => {
    if (!line.trim() || line.startsWith('#')) return;
    const where = `data/products.tsv line ${i + 1}`;
    const cells = line.split('\t').map((c) => c.trim().replace(/^"(.*)"$/, '$1').trim());
    if (!header) {
      header = cells.map((c) => c.toLowerCase());
      const missing = COLS.filter((c) => !header.includes(c));
      if (missing.length) errors.push(`${where}: header is missing column(s): ${missing.join(', ')}`);
      return;
    }
    const row = Object.fromEntries(header.map((h, k) => [h, cells[k] ?? '']));
    if (cells.length > header.length && cells.slice(header.length).some(Boolean)) errors.push(`${where}: more cells than columns (a tab inside a title?)`);
    if (!row.name) { errors.push(`${where}: name is empty`); return; }
    if (!row.type) errors.push(`${where}: type is empty (${row.name.slice(0, 40)})`);
    if (!STATUS.includes(row.status.toLowerCase())) errors.push(`${where}: unknown status "${row.status}" (use Public, Embargo, Private, Submitted or In preparation)`);
    // Embargoed / unreleased products must never be committed: the repository
    // (and its history) may become public even though the row would be hidden.
    if (['embargo', 'private', 'submitted', 'in preparation'].includes(row.status.toLowerCase())) {
      errors.push(`${where}: status "${row.status}" — remove this row; embargoed or unreleased products must not be committed (keep them in your private spreadsheet)`);
      return;
    }
    if (row.status.toLowerCase() !== 'public') return; // blank status = not shown
    publicCount++;
    if (row.doi && !/^10\.\d{4,9}\/\S+$/.test(row.doi)) errors.push(`${where}: DOI "${row.doi}" should look like 10.xxxx/… without https://doi.org/`);
    if (row.released && !/^\d{4}(-\d{2}){0,2}$/.test(row.released)) errors.push(`${where}: released "${row.released}" should be YYYY-MM-DD, YYYY-MM or YYYY (Excel may have reformatted it)`);
    if (row.url && !/^https?:\/\//.test(row.url)) errors.push(`${where}: url must start with https://`);
    if (!row.accession && !row.doi && !row.url) errors.push(`${where}: needs an accession, DOI or url so it can be linked`);
    const key = (row.accession.split(/[\s(]/)[0] || row.doi || row.url).toLowerCase();
    if (key && seenProd.has(key)) errors.push(`${where}: duplicate of line ${seenProd.get(key)} (${key})`);
    if (key) seenProd.set(key, i + 1);
    for (const tok of row.publications.split(';').map((t) => t.trim()).filter(Boolean)) {
      const t = tok.replace(/^(pmid|doi):\s*/i, '').toLowerCase();
      if (!pubIndex.has(t)) unmatched.add(tok);
    }
  });
  if (unmatched.size) warnings.push(`products.tsv: ${unmatched.size} publication reference(s) not on this site (linked to PubMed/DOI instead): ${[...unmatched].join(', ')}`);
  console.log(`Products — ${publicCount} public row(s) in products.tsv`);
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
