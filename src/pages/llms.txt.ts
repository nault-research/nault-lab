/**
 * EXPERIMENTAL: /llms.txt (https://llmstxt.org). A plain-Markdown index of the
 * site's authoritative pages. No major AI system is known to rely on it for
 * discovery or ranking. Disable with `llmsTxt: false` in site.yaml, or delete
 * this file.
 */
import type { APIRoute } from 'astro';
import { site, canonical } from '../lib/site';
import { getThemes, getPublications, getResources, publicationData } from '../lib/content';

export const GET: APIRoute = async () => {
  if (!site.llmsTxt) return new Response('', { status: 404 });
  const [themes, pubs, resources] = await Promise.all([getThemes(), getPublications(), getResources()]);
  const out = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `Principal investigator: ${site.pi.name}, ${site.pi.honorificSuffix} — ${site.pi.jobTitle}, ${site.department.name}, ${site.institution.name}.`,
    '',
    '## Main pages',
    `- [Research](${canonical('/research/')})`,
    `- [Publications](${canonical('/publications/')})`,
    `- [People](${canonical('/people/')})`,
    `- [Data & Tools](${canonical('/data-tools/')})`,
    `- [Collaborations](${canonical('/collaborations/')})`,
  ];
  if (themes.length) {
    out.push('', '## Research themes', ...themes.map((t) => `- [${t.data.title}](${canonical(`/research/${t.id}/`)}): ${t.data.description}`));
  }
  if (pubs.length) {
    out.push('', '## Publications', ...pubs.map((p) => `- [${p.data.title.replace(/\.$/, '')}](${canonical(`/publications/${p.id}/`)}) — ${p.data.journal}, ${p.data.year}${p.data.doi ? `. https://doi.org/${p.data.doi}` : ''}`));
  }
  const pubData = publicationData(pubs);
  if (pubData.length) {
    out.push('', '## Data and code deposited with our publications', ...pubData.map((d) => `- [${d.name}](${d.url}) (${d.repository}${d.accession ? ` ${d.accession}` : ''}) — for ${d.pubs.map((p) => `[${p.data.title.replace(/\.$/, '')}](${canonical(`/publications/${p.id}/`)})`).join('; ')}`));
  }
  if (resources.length) {
    out.push('', '## Data and software', ...resources.map((r) => `- [${r.data.name}](${r.data.url ?? canonical(`/data-tools/#${r.id}`)}): ${r.data.description}`));
  }
  out.push('', '## Machine-readable data', `- [Publications (JSON)](${canonical('/publications.json')})`, `- [Publications (BibTeX)](${canonical('/publications.bib')})`, `- [Research themes (JSON)](${canonical('/research.json')})`, `- [Resources (JSON)](${canonical('/resources.json')})`, '');
  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
