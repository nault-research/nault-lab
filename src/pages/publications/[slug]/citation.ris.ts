import type { APIRoute } from 'astro';
import { getPublications, type Publication } from '../../../lib/content';
import { toRIS } from '../../../lib/citations';

export async function getStaticPaths() {
  return (await getPublications()).map((pub) => ({ params: { slug: pub.id }, props: { pub } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(toRIS((props as { pub: Publication }).pub), {
    headers: { 'Content-Type': 'application/x-research-info-systems; charset=utf-8' },
  });
