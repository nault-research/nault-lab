import type { APIRoute } from 'astro';
import { site } from '../lib/site';
import { getResources, getPublications, publicationData } from '../lib/content';
import { resourceRecord, publicationDataRecord, json, EXPORT_SCHEMA_VERSION } from '../lib/exports';

export const GET: APIRoute = async () =>
  json({
    schemaVersion: EXPORT_SCHEMA_VERSION,
    source: site.origin,
    laboratory: site.name,
    generated: new Date().toISOString(),
    resources: (await getResources()).map(resourceRecord),
    // Data and code deposited for specific publications (from each publication's `data:` list).
    publicationData: publicationData(await getPublications()).map(publicationDataRecord),
  });
