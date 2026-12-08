import type { APIRoute } from 'astro';
import { getPublications, type Publication } from '../../../lib/content';
import { toBibTeX } from '../../../lib/citations';

export async function getStaticPaths() {
  return (await getPublications()).map((pub) => ({ params: { slug: pub.id }, props: { pub } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(toBibTeX((props as { pub: Publication }).pub), {
    headers: { 'Content-Type': 'application/x-bibtex; charset=utf-8' },
  });
