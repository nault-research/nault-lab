import type { APIRoute } from 'astro';
import { site } from '../lib/site';
import { getPublications } from '../lib/content';
import { publicationRecord, json, EXPORT_SCHEMA_VERSION } from '../lib/exports';

export const GET: APIRoute = async () =>
  json({
    schemaVersion: EXPORT_SCHEMA_VERSION,
    source: site.origin,
    laboratory: site.name,
    generated: new Date().toISOString(),
    publications: (await getPublications()).map(publicationRecord),
  });
