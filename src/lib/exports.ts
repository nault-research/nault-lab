/**
 * Public machine-readable records. Visible pages and these exports are
 * generated from the same content records. Only fields intended for public
 * release are included; summaries appear only once approved (in production).
 * Schemas are documented in docs/data-exports.md.
 */
import { canonical, isProduction } from './site';
import { authorName } from './citations';
import { showSummary, pubKeywords, type Publication, type Theme, type Product } from './content';

export const EXPORT_SCHEMA_VERSION = '1.0';

export function publicationRecord(p: Publication) {
  const d = p.data;
  const summaryOk = showSummary(p, isProduction);
  return {
    id: p.id,
    url: canonical(`/publications/${p.id}/`),
    title: d.title.replace(/\.$/, ''),
    authors: d.authors.map(authorName),
    year: d.year,
    date: d.date?.toISOString().slice(0, 10) ?? null,
    journal: d.journal,
    volume: d.volume ?? null,
    issue: d.issue ?? null,
    pages: d.pages ?? null,
    doi: d.doi ?? null,
    pmid: d.pmid ?? null,
    pmcid: d.pmcid ?? null,
    type: d.type,
    status: d.status,
    themes: d.themes,
    featured: d.featured,
    keywords: pubKeywords(p),
    summary: summaryOk ? d.summary ?? null : null,
    findings: summaryOk ? d.findings : [],
    limitations: summaryOk ? d.limitations : [],
    summaryReview: d.summaryReview,
    chemicals: d.chemicals,
    diets: d.diets,
    genes: d.genes,
    models: d.models,
    methods: d.methods,
    data: d.data,
    funding: d.funding,
    datasets: d.datasets,
    software: d.software,
    preprint: d.preprint ?? null,
    publishedVersion: d.publishedVersion ?? null,
  };
}

export const themeRecord = (t: Theme) => ({
  id: t.id,
  url: canonical(`/research/${t.id}/`),
  title: t.data.title,
  shortTitle: t.data.shortTitle,
  description: t.data.description,
  summary: t.data.summary,
  questions: t.data.questions,
  keywords: t.data.keywords,
  related: t.data.related,
  review: t.data.review,
});

/** Public product record (only fields shown on Data & Tools). */
export const productRecord = (p: Product) => ({
  id: `data-${p.key}`,
  url: canonical(`/data-tools/#data-${p.key}`),
  name: p.name,
  type: p.type,
  category: p.category,
  repository: p.repository || null,
  accession: p.accession || null,
  doi: p.doi || null,
  externalUrl: p.url || null,
  released: p.released || null,
  version: p.version || null,
  keywords: p.keywords,
  publications: p.pubs.map((x) => x.id),
  externalPublications: p.externalPubs,
});

export const json = (body: unknown) =>
  new Response(JSON.stringify(body, null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
