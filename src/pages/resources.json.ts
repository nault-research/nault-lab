import type { APIRoute } from 'astro';
import { site } from '../lib/site';
import { getProducts } from '../lib/content';
import { productRecord, json, EXPORT_SCHEMA_VERSION } from '../lib/exports';

/** Research products shown on Data & Tools (datasets, code, standards, data portals). */
export const GET: APIRoute = async () =>
  json({
    schemaVersion: EXPORT_SCHEMA_VERSION,
    source: site.origin,
    laboratory: site.name,
    generated: new Date().toISOString(),
    products: (await getProducts()).map(productRecord),
  });
