/**
 * robots.txt, generated from `crawlers` in src/data/site.yaml.
 * Non-production builds (dev, GitHub Pages preview) disallow everything.
 */
import type { APIRoute } from 'astro';
import { site, isIndexable, canonical } from '../lib/site';

const labels: Record<string, string> = {
  search: 'Conventional search engines',
  aiSearch: 'AI search and retrieval crawlers',
  aiUser: 'User-initiated AI fetchers',
  aiTraining: 'AI model-training crawlers',
};

export const GET: APIRoute = () => {
  const lines: string[] = [];
  if (!isIndexable) {
    lines.push('# Preview / development build — not for indexing.', 'User-agent: *', 'Disallow: /');
  } else {
    for (const [key, group] of Object.entries(site.crawlers)) {
      lines.push(`# ${labels[key] ?? key}`);
      if (group.allow === null) {
        lines.push(`# No agent-specific rule (investigator decision pending): ${group.agents.join(', ')}`, '');
        continue;
      }
      for (const a of group.agents) lines.push(`User-agent: ${a}`);
      lines.push(group.allow ? 'Allow: /' : 'Disallow: /', '');
    }
    lines.push('# Everyone else', 'User-agent: *', 'Allow: /', '', `Sitemap: ${canonical('/sitemap-index.xml')}`);
  }
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
