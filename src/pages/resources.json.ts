import type { APIRoute } from 'astro';
import { site } from '../lib/site';
import { getResources } from '../lib/content';
import { resourceRecord, json, EXPORT_SCHEMA_VERSION } from '../lib/exports';

export const GET: APIRoute = async () =>
  json({
    schemaVersion: EXPORT_SCHEMA_VERSION,
    source: site.origin,
    laboratory: site.name,
    generated: new Date().toISOString(),
    resources: (await getResources()).map(resourceRecord),
  });
