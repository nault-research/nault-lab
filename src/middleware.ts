/**
 * External links open in a new tab.
 *
 * Runs at build time on every generated HTML page (templates and Markdown
 * content alike), so authors never need to add anything to their links.
 * A link is "external" when it points to another website: absolute http(s)
 * URLs whose host is not this site (canonical origin or current deployment).
 *
 * Each external link gets target="_blank", rel="noopener noreferrer" and
 * aria-describedby pointing at a hidden "Opens in a new tab" note in the
 * layout, so screen-reader users are told before the tab changes.
 */
import { defineMiddleware } from 'astro:middleware';
import { site } from './lib/site';

const ANCHOR = /<a\b([^>]*?)\bhref="(https?:\/\/[^"]+)"([^>]*)>/gi;

export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  if (!(response.headers.get('content-type') ?? '').includes('text/html')) return response;

  const ownHosts = new Set([new URL(site.origin).host]);
  if (context.site) ownHosts.add(new URL(context.site).host);

  const html = await response.text();
  const out = html.replace(ANCHOR, (match, before: string, href: string, after: string) => {
    if (/\btarget=/.test(before + after)) return match; // author already chose
    let host: string;
    try { host = new URL(href).host; } catch { return match; }
    if (ownHosts.has(host)) return match;
    const attrs = (before + after).replace(/\s*\brel="[^"]*"/g, '');
    return `<a${attrs} href="${href}" target="_blank" rel="noopener noreferrer" aria-describedby="new-tab-note">`;
  });

  return new Response(out, { status: response.status, statusText: response.statusText, headers: response.headers });
});
