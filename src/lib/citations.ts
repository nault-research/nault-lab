/**
 * Bibliographic formatting generated from publication records:
 * human-readable citation, BibTeX and RIS.
 */
import type { Publication } from './content';

export type Author = Publication['data']['authors'][number];
export const authorName = (a: Author) => (typeof a === 'string' ? a : a.name);

/** "Rance Nault" → { family: "Nault", given: "Rance" } (last token is family name). */
export function splitName(name: string) {
  const parts = name.trim().split(/\s+/);
  const family = parts.pop() ?? name;
  return { family, given: parts.join(' ') };
}

const initials = (given: string) =>
  given.split(/[\s-]+/).filter(Boolean).map((g) => g[0].toUpperCase()).join('');

/** Compact author list: "Nault R, Saha S, … Zacharewski T". */
export function authorList(authors: Author[], max = 10): string {
  const names = authors.map((a) => {
    const { family, given } = splitName(authorName(a));
    return `${family} ${initials(given)}`.trim();
  });
  return names.length > max ? `${names.slice(0, max - 1).join(', ')}, … ${names.at(-1)}` : names.join(', ');
}

export function citation(p: Publication): string {
  const d = p.data;
  let s = `${authorList(d.authors, 50)}. ${d.title.replace(/\.$/, '')}. ${d.journal}. ${d.year}`;
  if (d.volume) s += `;${d.volume}`;
  if (d.issue) s += `(${d.issue})`;
  if (d.pages) s += `:${d.pages}`;
  s += '.';
  if (d.doi) s += ` doi:${d.doi}`;
  if (d.status === 'preprint') s += ' [Preprint]';
  return s;
}

const bibEscape = (s: string) => s.replace(/[{}]/g, '').replace(/&/g, '\\&').replace(/%/g, '\\%');

export function toBibTeX(p: Publication): string {
  const d = p.data;
  const kind = d.status === 'preprint' || d.type === 'preprint' ? 'misc' : 'article';
  const fields: [string, string | undefined][] = [
    ['title', `{${bibEscape(d.title.replace(/\.$/, ''))}}`],
    ['author', d.authors.map((a) => { const { family, given } = splitName(authorName(a)); return `${family}, ${given}`; }).join(' and ')],
    [kind === 'misc' ? 'howpublished' : 'journal', d.journal],
    ['year', String(d.year)],
    ['volume', d.volume],
    ['number', d.issue],
    ['pages', d.pages?.replace('-', '--')],
    ['doi', d.doi],
    ['pmid', d.pmid],
    ['pmcid', d.pmcid],
    ['url', d.doi ? `https://doi.org/${d.doi}` : undefined],
  ];
  const body = fields
    .filter(([, v]) => v)
    .map(([k, v]) => `  ${k} = {${k === 'title' ? v : bibEscape(v!)}}`)
    .join(',\n');
  return `@${kind}{${p.id},\n${body}\n}\n`;
}

export function toRIS(p: Publication): string {
  const d = p.data;
  const lines: string[] = [`TY  - ${d.status === 'preprint' ? 'UNPB' : 'JOUR'}`, `TI  - ${d.title.replace(/\.$/, '')}`];
  for (const a of d.authors) {
    const { family, given } = splitName(authorName(a));
    lines.push(`AU  - ${family}, ${given}`);
  }
  lines.push(`T2  - ${d.journal}`, `PY  - ${d.year}`);
  if (d.date) lines.push(`DA  - ${d.date.toISOString().slice(0, 10).replace(/-/g, '/')}`);
  if (d.volume) lines.push(`VL  - ${d.volume}`);
  if (d.issue) lines.push(`IS  - ${d.issue}`);
  if (d.pages) {
    const [sp, ep] = d.pages.split('-');
    lines.push(`SP  - ${sp}`);
    if (ep) lines.push(`EP  - ${ep}`);
  }
  if (d.doi) lines.push(`DO  - ${d.doi}`, `UR  - https://doi.org/${d.doi}`);
  if (d.pmid) lines.push(`AN  - PMID:${d.pmid}`);
  lines.push('ER  - ');
  return lines.join('\r\n') + '\r\n';
}
