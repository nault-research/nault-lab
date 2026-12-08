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
  return all.sort((a, b) => pubTime(b) - pubTime(a) || a.data.title.localeCompare(b.data.title));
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
