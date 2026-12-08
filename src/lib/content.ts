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

/** Resources associated with a theme or with any of the given publications. */
export const resourcesFor = (resources: Resource[], themeId?: string, pubIds: string[] = []) =>
  resources.filter(
    (r) => (themeId && r.data.themes.includes(themeId)) || r.data.publications.some((id) => pubIds.includes(id)),
  );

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

/** Every keyword in use, sorted alphabetically (for the filter dropdown). */
export function allKeywords(pubs: Publication[]): string[] {
  const map = new Map<string, string>();
  for (const p of pubs) for (const k of pubKeywords(p)) if (!map.has(k.toLowerCase())) map.set(k.toLowerCase(), k);
  return [...map.values()].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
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
