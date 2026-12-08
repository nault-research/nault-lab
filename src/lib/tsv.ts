/**
 * Minimal TSV reader for files edited in Excel or a text editor.
 * Skips blank lines and lines starting with "#". The first remaining line is
 * the header. Handles Excel-style quoted cells ("…" with "" for a quote).
 */
export function parseTsv(text: string): Record<string, string>[] {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('#'));
  if (!lines.length) return [];
  const unquote = (v: string) => {
    const t = v.trim();
    return t.startsWith('"') && t.endsWith('"') && t.length >= 2 ? t.slice(1, -1).replace(/""/g, '"').trim() : t;
  };
  const header = lines[0].split('\t').map((h) => unquote(h).toLowerCase());
  return lines.slice(1).map((line) => {
    const cells = line.split('\t').map(unquote);
    return Object.fromEntries(header.map((h, i) => [h, cells[i] ?? '']));
  });
}

/** Lowercase, hyphenated identifier from any string. */
export const slugify = (s: string) =>
  s.toLowerCase().replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
