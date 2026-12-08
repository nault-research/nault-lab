import type { APIRoute } from 'astro';
import { site } from '../lib/site';
import { getPublications } from '../lib/content';
import { toBibTeX } from '../lib/citations';

export const GET: APIRoute = async () => {
  const pubs = await getPublications();
  const header = `% Publications of the ${site.name} — ${site.origin}\n% Generated ${new Date().toISOString().slice(0, 10)}\n\n`;
  return new Response(header + pubs.map(toBibTeX).join('\n'), {
    headers: { 'Content-Type': 'application/x-bibtex; charset=utf-8' },
  });
};
