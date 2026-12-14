/**
 * Site configuration and URL helpers.
 * Everything site-wide is read from src/data/site.yaml.
 */
import { parse } from 'yaml';
import siteYaml from '../data/site.yaml?raw';

export interface Profile { label: string; url: string }
export interface SiteConfig {
  origin: string;
  name: string;
  legalName: string;
  tagline: string;
  description: string;
  language: string;
  locale: string;
  pi: { id: string; name: string; honorificSuffix?: string; jobTitle: string };
  institution: { name: string; url: string; ror?: string };
  department: { name: string; url: string };
  contact: {
    email: string | null;
    phone: string | null;
    address: { streetAddress: string | null; locality: string; region: string; postalCode: string; country: string };
  };
  profiles: Record<string, Profile | string | null>;
  nav: { label: string; href: string }[];
  verification: { google: string | null; bing: string | null };
  crawlers: Record<string, { allow: boolean | null; agents: string[] }>;
  llmsTxt: boolean;
  templateMode?: boolean;
  /** Show the Opportunities section on the People page. */
  recruiting?: boolean;
}

export const site: SiteConfig = parse(siteYaml);

/**
 * Template mode shows review badges ("Draft", "Placeholder"), the preview
 * banner and labelled image placeholders. Set `templateMode: false` in
 * site.yaml for a release look. Production builds still check review status.
 */
export const templateMode = site.templateMode !== false;

/** development | preview | production */
export const DEPLOY_ENV: string = (import.meta.env.DEPLOY_ENV as string) ?? 'development';
export const isProduction = DEPLOY_ENV === 'production';
/** Only production builds may be indexed by search engines. */
export const isIndexable = isProduction;

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefix an internal root-relative path with the deployment base path. */
export function url(path: string): string {
  if (/^(https?:|mailto:|#)/.test(path)) return path;
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${p}`;
}

/** Canonical absolute URL on the production origin (ignores base path). */
export function canonical(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return new URL(p, site.origin).href;
}

/** Strip the deployment base from a pathname, returning a root-relative path. */
export function stripBase(pathname: string): string {
  if (BASE && pathname.startsWith(BASE)) return pathname.slice(BASE.length) || '/';
  return pathname;
}

/** Verified external profile links (null entries removed). */
export function verifiedProfiles(): Profile[] {
  return Object.values(site.profiles).filter(
    (p): p is Profile => !!p && typeof p === 'object' && !!p.url,
  );
}
