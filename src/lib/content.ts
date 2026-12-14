/**
 * Content access helpers. Pages call these instead of getCollection directly,
 * so ordering, review gating and cross-references live in one place.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import keywordsTsv from '../data/publication-keywords.tsv?raw';

export type Publication = CollectionEntry<'publications'>;
export type Theme = CollectionEntry<'research'>;
export type Person = CollectionEntry<'people'>;
export type Resource = CollectionEntry<'resources'>;
export type NewsItem = CollectionEntry<'news'>;
export type ProductEntry = CollectionEntry<'products'>;
export type Collaboration = CollectionEntry<'collaborations'>;
export type Funding = CollectionEntry<'funding'>;

const pubTime = (p: Publication) => (p.data.date ? p.data.date.getTime() : Date.UTC(p.data.year, 0, 1));

export async function getPublications(): Promise<Publication[]> {
  const all = await getCollection('publications');
  // Newest first: by citation year, then by (online) publication date within a year.
  return all.sort((a, b) => b.data.year - a.data.year || pubTime(b) - pubTime(a) || a.data.title.localeCompare(b.data.title));
}

export async function getFeaturedPublications(limit = 3): Promise<Publication[]> {
  return (await getPublications()).filter((p) => p.data.featured).slice(0, limit);
}

export async function getThemes(): Promise<Theme[]> {
  return (await getCollection('research')).sort((a, b) => a.data.order - b.data.order);
}

const roleOrder = ['pi', 'postdoc', 'staff', 'graduate', 'undergraduate', 'alumni'] as const;
export async function getPeople(): Promise<Person[]> {
  return (await getCollection('people')).sort(
    (a, b) =>
      roleOrder.indexOf(a.data.role) - roleOrder.indexOf(b.data.role) ||
      a.data.order - b.data.order ||
      a.data.name.localeCompare(b.data.name),
  );
}

export async function getResources(): Promise<Resource[]> {
  return (await getCollection('resources')).sort((a, b) => a.data.name.localeCompare(b.data.name));
}

export async function getNews(): Promise<NewsItem[]> {
  return (await getCollection('news')).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Publications associated with a theme (via the publication's `themes`). */
export const publicationsForTheme = (pubs: Publication[], themeId: string) =>
  pubs.filter((p) => p.data.themes.includes(themeId));

export const roleLabels: Record<Person['data']['role'], string> = {
  pi: 'Principal investigator',
  postdoc: 'Postdoctoral researchers',
  staff: 'Research staff',
  graduate: 'Graduate students',
  undergraduate: 'Undergraduate researchers',
  alumni: 'Alumni',
};

export const typeLabels: Record<Publication['data']['type'], string> = {
  article: 'Research article',
  review: 'Review',
  preprint: 'Preprint',
  'book-chapter': 'Book chapter',
  'data-paper': 'Data paper',
  'software-paper': 'Software paper',
  other: 'Other',
};

export const resourceTypeLabels: Record<Resource['data']['type'], string> = {
  dataset: 'Dataset',
  software: 'Software',
  explorer: 'Data explorer',
  standard: 'Standard',
  infrastructure: 'Infrastructure',
};

/** Summaries/findings are shown only when approved, except outside production. */
export function showSummary(p: Publication, production: boolean): boolean {
  return production ? p.data.summaryReview === 'approved' : true;
}

/**
 * Keywords from src/data/publication-keywords.tsv:
 *   id<TAB>keywords   with keywords separated by semicolons.
 * Lines starting with # and the header row are ignored.
 */
const tsvKeywords: Map<string, string[]> = new Map(
  keywordsTsv
    .split(/\r?\n/)
    .filter((l) => l.trim() && !l.startsWith('#') && !/^id\t/i.test(l))
    .map((l) => {
      const [id, kw = ''] = l.split('\t');
      return [id.trim(), kw.split(';').map((k) => k.trim()).filter(Boolean)] as [string, string[]];
    }),
);

/** All keywords for a publication: front matter first, then the TSV; de-duplicated, case-insensitive. */
export function pubKeywords(p: Publication): string[] {
  const seen = new Set<string>();
  return [...p.data.keywords, ...(tsvKeywords.get(p.id) ?? [])].filter((k) => {
    const key = k.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Keywords for the filter dropdown, sorted alphabetically.
 *
 * Only keywords shared by at least `minCount` publications are offered, so the
 * list stays browsable. Every keyword still appears on the publication's own
 * page, in its JSON-LD and in publications.json, so none is lost to search
 * engines or AI tools — this limit only affects the dropdown.
 */
export function allKeywords(pubs: Publication[], minCount = 2): string[] {
  const label = new Map<string, string>();
  const count = new Map<string, number>();
  for (const p of pubs) {
    for (const k of new Set(pubKeywords(p).map((k) => k.toLowerCase()))) count.set(k, (count.get(k) ?? 0) + 1);
    for (const k of pubKeywords(p)) if (!label.has(k.toLowerCase())) label.set(k.toLowerCase(), k);
  }
  return [...label.entries()]
    .filter(([k]) => (count.get(k) ?? 0) >= minCount)
    .map(([, v]) => v)
    .sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
}

/** Stable value for filter matching. */
export const keywordKey = (k: string) => k.toLowerCase().replace(/\s+/g, '-');

/* ---------- Data and code deposited for publications ---------- */
export type DataLink = Publication['data']['data'][number];
export interface PublicationData extends DataLink {
  /** Stable anchor/identifier, e.g. "gse184506". */
  key: string;
  /** Display name. */
  name: string;
  /** Publications that list this item (an item can serve several papers). */
  pubs: Publication[];
}

const slug = (s: string) => s.toLowerCase().replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
export const dataKey = (d: DataLink) => slug(d.accession || d.doi || d.url);
export const dataName = (d: DataLink) => d.label || [d.repository, d.accession].filter(Boolean).join(' ') || d.repository;

/** All data/code items across publications, de-duplicated by accession/DOI/URL. */
export function publicationData(pubs: Publication[]): PublicationData[] {
  const map = new Map<string, PublicationData>();
  for (const p of pubs) {
    for (const d of p.data.data) {
      const key = dataKey(d);
      const existing = map.get(key);
      if (existing) {
        if (!existing.pubs.includes(p)) existing.pubs.push(p);
        if (!existing.label && d.label) { existing.label = d.label; existing.name = dataName(d); }
      } else {
        map.set(key, { ...d, key, name: dataName(d), pubs: [p] });
      }
    }
  }
  return [...map.values()];
}

export const dataTypeLabels: Record<DataLink['type'], string> = {
  dataset: 'Dataset',
  code: 'Code',
  software: 'Software',
  protocol: 'Protocol',
  other: 'Other',
};

/* ---------- People helpers ---------- */
/** Former members: role "alumni" or `current: false`. */
export const isFormer = (p: Person) => p.data.role === 'alumni' || !p.data.current;

/** Portrait (or labelled placeholder) for a person. */
/** Initials for a person, e.g. "Rance Nault" → "RN". */
export const personInitials = (p: Person) =>
  p.data.name.replace(/[^\p{L}\s.-]/gu, '').split(/\s+/).filter((w) => !/^[A-Z]\.$/.test(w) && w.length > 1)
    .slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');

export const personImage = (p: Person) =>
  p.data.image ?? { alt: `Portrait of ${p.data.name}`, label: 'Portrait — portrait', modality: 'portrait' as const, ratio: '4/5' };

const article = (w: string) => (/^[aeiou]/i.test(w) ? 'an' : 'a');

/** One-sentence description; generated when the record has none. */
export function personDescription(p: Person, labName: string): string {
  const d = p.data;
  if (d.description) return d.description;
  if (isFormer(p)) {
    return `${d.name} was ${article(d.position)} ${d.position} in the ${labName}${d.years ? ` (${d.years})` : ''}.${d.nowAt ? ` Now: ${d.nowAt}.` : ''}`.slice(0, 170);
  }
  return `${d.name} is ${article(d.position)} ${d.position} in the ${labName}.`;
}

/* ---------- Research products: one list for Data & Tools ----------
 * Three sources, merged and de-duplicated (by accession, DOI or URL):
 *   1. src/data/products.tsv                (main catalogue)
 *   2. src/content/resources/*.md           (standalone records)
 *   3. `data:` lists in publication records (per-paper deposits)
 */
export type ProductCategory = 'dataset' | 'software' | 'standard' | 'portal';
export interface Product {
  key: string;
  name: string;
  type: string;               // display type, e.g. "Transcriptomics", "Code"
  category: ProductCategory;  // drives the structured-data type
  repository: string;
  accession: string;
  doi: string;
  url: string;
  released: string;           // YYYY[-MM[-DD]] or ''
  year: number | null;
  version: string;
  keywords: string[];
  description: string;
  pubs: Publication[];        // papers on this site
  externalPubs: { label: string; url: string }[]; // papers not on this site
  review: 'placeholder' | 'draft' | 'approved';
}

/** Category from a free-text type. */
export function productCategory(type: string): ProductCategory {
  const t = type.toLowerCase();
  if (/code|software|package|pipeline|tool/.test(t)) return 'software';
  if (/standard|guideline|ontology|template/.test(t)) return 'standard';
  if (/portal|commons|explorer|repository|database|infrastructure/.test(t)) return 'portal';
  return 'dataset';
}

/** Landing-page URL from repository + accession where the pattern is known. */
export function productUrl(repository: string, accession: string, doi: string, url: string): string {
  if (url) return url;
  const acc = accession.split(/[\s(]/)[0];
  const r = repository.toLowerCase();
  if (acc) {
    if (r === 'geo' || /^GS[EM]\d+$/.test(acc)) return `https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=${acc}`;
    if (r === 'sra' || /^[SED]RP\d+$/.test(acc)) return `https://www.ncbi.nlm.nih.gov/sra/?term=${acc}`;
    if (r === 'metabolights' || /^MTBLS\d+$/.test(acc)) return `https://www.ebi.ac.uk/metabolights/${acc}`;
    if (r.includes('bioimage') || /^S-BIAD\d+$/.test(acc)) return `https://www.ebi.ac.uk/biostudies/bioimages/studies/${acc}`;
    if (r === 'arrayexpress' || /^E-[A-Z]{4}-\d+$/.test(acc)) return `https://www.ebi.ac.uk/biostudies/arrayexpress/studies/${acc}`;
    if (r === 'pride' || /^PXD\d+$/.test(acc)) return `https://www.ebi.ac.uk/pride/archive/projects/${acc}`;
  }
  if (doi) return `https://doi.org/${doi}`;
  return '';
}

const splitList = (s: string) => s.split(';').map((x) => x.trim()).filter(Boolean);

/** Resolve PMIDs / DOIs / site ids to site publications, or external links. */
function resolvePubs(tokens: string[], pubs: Publication[]) {
  const site: Publication[] = [];
  const external: { label: string; url: string }[] = [];
  for (const raw of tokens) {
    const t = raw.replace(/^pmid:\s*/i, '').replace(/^doi:\s*/i, '').replace(/^https?:\/\/(dx\.)?doi\.org\//i, '');
    const match = pubs.find((p) => p.id === t || p.data.pmid === t || (p.data.doi && p.data.doi.toLowerCase() === t.toLowerCase()));
    if (match) { if (!site.includes(match)) site.push(match); }
    else if (/^\d+$/.test(t)) external.push({ label: `PMID ${t}`, url: `https://pubmed.ncbi.nlm.nih.gov/${t}/` });
    else if (/^10\./.test(t)) external.push({ label: `doi:${t}`, url: `https://doi.org/${t}` });
  }
  return { site, external };
}

const yearOf = (released: string) => (released ? Number(released.slice(0, 4)) : null);

export async function getProducts(): Promise<Product[]> {
  const [rows, resources, pubs] = await Promise.all([getCollection('products'), getResources(), getPublications()]);
  const map = new Map<string, Product>();
  const add = (p: Product) => {
    const existing = map.get(p.key);
    if (!existing) { map.set(p.key, p); return; }
    for (const pub of p.pubs) if (!existing.pubs.includes(pub)) existing.pubs.push(pub);
    for (const e of p.externalPubs) if (!existing.externalPubs.some((x) => x.url === e.url)) existing.externalPubs.push(e);
  };
  const keyOf = (accession: string, doi: string, url: string, name: string) =>
    slug(accession.split(/[\s(]/)[0] || doi || url || name);

  for (const r of rows) {
    const d = r.data;
    const { site, external } = resolvePubs(splitList(d.publications), pubs);
    add({
      key: keyOf(d.accession, d.doi, d.url, d.name), name: d.name, type: d.type, category: productCategory(d.type),
      repository: d.repository, accession: d.accession, doi: d.doi, url: productUrl(d.repository, d.accession, d.doi, d.url),
      released: d.released, year: yearOf(d.released), version: d.version, keywords: splitList(d.keywords),
      description: d.description, pubs: site, externalPubs: external, review: 'approved',
    });
  }
  for (const r of resources) {
    const d = r.data;
    const typeLabel = resourceTypeLabels[d.type];
    add({
      key: keyOf(d.accession ?? '', d.doi ?? '', d.url ?? '', d.name), name: d.name, type: typeLabel,
      category: d.type === 'software' ? 'software' : d.type === 'dataset' ? 'dataset' : d.type === 'standard' ? 'standard' : 'portal',
      repository: d.repository ?? '', accession: d.accession ?? '', doi: d.doi ?? '',
      url: productUrl(d.repository ?? '', d.accession ?? '', d.doi ?? '', d.url ?? ''),
      released: '', year: null, version: '', keywords: [], description: d.description,
      pubs: pubs.filter((p) => d.publications.includes(p.id)), externalPubs: [], review: d.review,
    });
  }
  for (const item of publicationData(pubs)) {
    add({
      key: keyOf(item.accession ?? '', item.doi ?? '', item.url, item.name), name: item.name,
      type: dataTypeLabels[item.type], category: item.type === 'code' || item.type === 'software' ? 'software' : item.type === 'dataset' ? 'dataset' : 'standard',
      repository: item.repository, accession: item.accession ?? '', doi: item.doi ?? '', url: item.url,
      released: '', year: null, version: '', keywords: [], description: item.label ?? '',
      pubs: item.pubs, externalPubs: [], review: 'approved',
    });
  }
  return [...map.values()].sort((a, b) => (b.released || '0').localeCompare(a.released || '0') || a.name.localeCompare(b.name));
}

/** Products linked to a publication. */
export const productsForPublication = (products: Product[], pubId: string) => products.filter((p) => p.pubs.some((x) => x.id === pubId));
/** Products linked to a theme through their publications. */
export const productsForTheme = (products: Product[], themeId: string) => products.filter((p) => p.pubs.some((x) => x.data.themes.includes(themeId)));

export async function getCollaborations(): Promise<Collaboration[]> {
  return (await getCollection('collaborations')).sort((a, b) => a.data.order - b.data.order || a.data.name.localeCompare(b.data.name));
}

/** Normalise a grant reference for matching: "NIEHS P42 ES004911" → "niehsp42es004911". */
const normGrant = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Resolve a publication's `funding` entry to a funding record by id or award number. */
export function matchFunding(ref: string, grants: Funding[]): Funding | undefined {
  const r = normGrant(ref);
  return grants.find((g) => {
    if (normGrant(g.id) === r) return true;
    const a = g.data.award ? normGrant(g.data.award) : '';
    return a.length >= 5 && r.includes(a);
  });
}

export function publicationFunding(pub: Publication, grants: Funding[]): { ref: string; grant?: Funding }[] {
  return pub.data.funding.map((ref) => ({ ref, grant: matchFunding(ref, grants) }));
}

export async function getFunding(): Promise<Funding[]> {
  return (await getCollection('funding')).sort(
    (a, b) => a.data.order - b.data.order || (b.data.start ?? 0) - (a.data.start ?? 0) || a.data.title.localeCompare(b.data.title),
  );
}
