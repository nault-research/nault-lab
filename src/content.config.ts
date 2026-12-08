/**
 * Content collections and their validated schemas.
 *
 * Each record is a Markdown file with YAML front matter. The file name
 * (without extension) is the record's stable identifier, e.g.
 * src/content/publications/nault-2023-toxsci-zonation.md → id "nault-2023-toxsci-zonation".
 *
 * Cross-references between records (themes, publications, people, resources)
 * use these identifiers and are checked by scripts/validate-content.mjs.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseTsv, slugify } from './lib/tsv';

/**
 * Editorial review status — controls what may be deployed to production.
 *   placeholder – development stand-in; never publishable
 *   draft       – real but not yet approved by the investigator
 *   approved    – approved for public release
 * Production builds fail if any non-approved record exists (see README).
 */
const review = z.enum(['placeholder', 'draft', 'approved']).default('draft');

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase-hyphenated identifiers');
const idList = z.array(id).default([]);

/** Scientific image or placeholder. Supply `src` once the real image exists. */
const image = z.object({
  src: z.string().optional(),
  alt: z.string().min(1),
  label: z.string().optional(),
  modality: z
    .enum(['immunofluorescence', 'histology', 'zonation', 'umap', 'spatial', 'network', 'portrait', 'group', 'abstract', 'generic'])
    .default('generic'),
  ratio: z.string().regex(/^\d+(\.\d+)?\/\d+(\.\d+)?$/).default('16/9'),
  caption: z.string().optional(),
  credit: z.string().optional(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
});

const link = z.object({ label: z.string(), url: z.url() });

/**
 * A dataset, code repository or other output deposited for a publication
 * (GEO, SRA, figshare, Zenodo, GitHub, …). Listed on the publication page and
 * on Data & Tools, and described in structured data.
 */
const dataLink = z.object({
  type: z.enum(['dataset', 'code', 'software', 'protocol', 'other']).default('dataset'),
  repository: z.string().min(1),             // e.g. "GEO", "figshare", "Zenodo", "GitHub"
  accession: z.string().optional(),          // e.g. "GSE184506"
  doi: z.string().regex(/^10\.\d{4,9}\/\S+$/, 'DOI without https://doi.org/ prefix').optional(),
  url: z.url(),                              // the landing page
  label: z.string().optional(),              // e.g. "snRNA-seq of TCDD-treated mouse liver"
  license: z.string().optional(),            // only where verified
});

const research = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/research' }),
  schema: z.object({
    title: z.string(),
    shortTitle: z.string(),
    order: z.number().int(),
    accent: z.enum(['amber', 'magenta', 'violet', 'cyan', 'teal']),
    description: z.string().max(170, 'Meta descriptions should be ≤ 170 characters'),
    summary: z.string(),
    hero: image,
    questions: z.array(z.string()).default([]),
    keywords: z.array(z.string()).default([]),
    people: idList,
    related: idList,
    review,
  }),
});

const author = z.union([
  z.string(),
  z.object({ name: z.string(), orcid: z.string().optional(), lab: z.boolean().optional() }),
]);

const publications = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/publications' }),
  schema: z.object({
    // --- Essential bibliographic fields (required) ---
    title: z.string(),
    authors: z.array(author).min(1),
    year: z.number().int().min(1990).max(2100),
    journal: z.string(),
    type: z.enum(['article', 'review', 'preprint', 'book-chapter', 'data-paper', 'software-paper', 'other']),
    status: z.enum(['published', 'in-press', 'preprint']).default('published'),

    // --- Optional bibliographic fields ---
    date: z.coerce.date().optional(),
    volume: z.string().optional(),
    issue: z.string().optional(),
    pages: z.string().optional(),
    doi: z.string().regex(/^10\.\d{4,9}\/\S+$/, 'DOI without https://doi.org/ prefix').optional(),
    pmid: z.string().regex(/^\d+$/).optional(),
    pmcid: z.string().regex(/^PMC\d+$/).optional(),
    fullTextUrl: z.url().optional(), // only where legitimately and publicly available
    license: z.string().optional(),

    // --- Classification ---
    themes: idList,
    featured: z.boolean().default(false),
    // Free-text keywords. Also settable in bulk via src/data/publication-keywords.tsv;
    // both sources are merged.
    keywords: z.array(z.string()).default([]),

    // --- Optional scientific annotation (gated by summaryReview) ---
    summary: z.string().optional(),
    questions: z.array(z.string()).default([]),
    findings: z.array(z.string()).default([]),
    limitations: z.array(z.string()).default([]),
    summaryReview: review,

    chemicals: z.array(z.string()).default([]),
    genes: z.array(z.string()).default([]),
    models: z.array(z.string()).default([]),
    methods: z.array(z.string()).default([]),
    // Data and code deposited for this paper (leave [] if none).
    data: z.array(dataLink).default([]),
    // Links to standalone records in src/content/resources/ (optional).
    datasets: idList,
    software: idList,
    preprint: id.optional(),         // id of the preprint record of this article
    publishedVersion: id.optional(), // id of the published record of this preprint
    graphicalAbstract: image.optional(),
    links: z.array(link).default([]),
  }),
});

const people = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/people' }),
  schema: z.object({
    name: z.string(),
    honorificSuffix: z.string().optional(),
    role: z.enum(['pi', 'postdoc', 'graduate', 'staff', 'undergraduate', 'alumni']),
    position: z.string(),                    // current members: job title; former members: their role in the lab
    order: z.number().int().default(100),
    affiliation: z.string().optional(),
    pronouns: z.string().optional(),
    description: z.string().max(170).optional(), // generated from name/position if omitted
    image: image.optional(),                     // placeholder portrait if omitted
    expertise: z.array(z.string()).default([]),
    interests: z.array(z.string()).default([]),
    themes: idList,
    orcid: z.url().optional(),
    email: z.email().optional(),
    links: z.array(link).default([]),
    education: z.array(z.string()).default([]),
    alumniOf: z.array(z.string()).default([]),
    current: z.boolean().default(true),      // false (or role: alumni) = listed under "Former lab members"
    // Former members only (both optional):
    years: z.string().optional(),            // time in the lab, e.g. "2021–2025"
    nowAt: z.string().optional(),            // where they are now, if known, e.g. "Postdoctoral fellow, University of X"
    review,
  }),
});

const resources = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/resources' }),
  schema: z.object({
    name: z.string(),
    type: z.enum(['dataset', 'software', 'explorer', 'standard', 'infrastructure']),
    description: z.string(),
    doi: z.string().optional(),
    accession: z.string().optional(),
    repository: z.string().optional(),
    url: z.url().optional(),
    license: z.string().optional(), // only where verified
    publications: idList,
    themes: idList,
    review,
  }),
});

const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().max(170),
    image: image.optional(),
    themes: idList,
    review,
  }),
});

/**
 * Research products (datasets, code, standards, data portals) from
 * src/data/products.tsv. Only rows with status "Public" are loaded.
 * Identifier = accession, else DOI, else name (lowercase-hyphenated).
 */
const products = defineCollection({
  loader: async () => {
    const rows = parseTsv(readFileSync(join(process.cwd(), 'src/data/products.tsv'), 'utf8'));
    return rows
      .filter((r) => r.name && r.status.toLowerCase() === 'public')
      .map((r) => ({ id: slugify(r.accession.split(/[\s(]/)[0] || r.doi || r.name), ...r }));
  },
  schema: z.object({
    name: z.string().min(1),
    type: z.string().min(1),
    repository: z.string().default(''),
    accession: z.string().default(''),
    doi: z.union([z.literal(''), z.string().regex(/^10\.\d{4,9}\/\S+$/, 'DOI without https://doi.org/ prefix')]).default(''),
    url: z.union([z.literal(''), z.url()]).default(''),
    released: z.union([z.literal(''), z.string().regex(/^\d{4}(-\d{2}){0,2}$/, 'Use YYYY-MM-DD, YYYY-MM or YYYY')]).default(''),
    version: z.string().default(''),
    status: z.string(),
    publications: z.string().default(''),
    keywords: z.string().default(''),
    description: z.string().default(''),
  }),
});

export const collections = { research, publications, people, resources, news, products };
