/**
 * JSON-LD (Schema.org) builders with persistent @id values.
 * Entity ids are stable URLs on the canonical origin with a fragment, e.g.
 *   https://www.rancenault.com/#lab
 *   https://www.rancenault.com/people/rance-nault/#person
 * Structured data must describe only what is visible on the page.
 */
import { site, canonical } from './site';
import { authorName, splitName } from './citations';
import type { Publication, Person, Resource, Theme, PublicationData } from './content';

type Node = Record<string, unknown>;

export const ids = {
  website: canonical('/#website'),
  lab: canonical('/#lab'),
  institution: canonical('/#msu'),
  department: canonical('/#department'),
  person: (id: string) => canonical(`/people/${id}/#person`),
  publication: (id: string) => canonical(`/publications/${id}/#article`),
  theme: (id: string) => canonical(`/research/${id}/#topic`),
  resource: (id: string) => canonical(`/data-tools/#${id}`),
  data: (key: string) => canonical(`/data-tools/#data-${key}`),
};

export function websiteNode(): Node {
  return {
    '@type': 'WebSite',
    '@id': ids.website,
    url: canonical('/'),
    name: site.name,
    description: site.description,
    inLanguage: site.language,
    publisher: { '@id': ids.lab },
  };
}

export function institutionNodes(): Node[] {
  const inst: Node = {
    '@type': 'CollegeOrUniversity',
    '@id': ids.institution,
    name: site.institution.name,
    url: site.institution.url,
  };
  if (site.institution.ror) inst.sameAs = [site.institution.ror];
  return [
    inst,
    {
      '@type': 'Organization',
      '@id': ids.department,
      name: site.department.name,
      url: site.department.url,
      parentOrganization: { '@id': ids.institution },
    },
  ];
}

export function labNode(): Node {
  const a = site.contact.address;
  const node: Node = {
    '@type': 'ResearchOrganization',
    '@id': ids.lab,
    name: site.name,
    url: canonical('/'),
    description: site.description,
    parentOrganization: { '@id': ids.department },
    founder: { '@id': ids.person(site.pi.id) },
    employee: { '@id': ids.person(site.pi.id) },
    address: {
      '@type': 'PostalAddress',
      ...(a.streetAddress ? { streetAddress: a.streetAddress } : {}),
      addressLocality: a.locality,
      addressRegion: a.region,
      postalCode: a.postalCode,
      addressCountry: a.country,
    },
  };
  if (site.contact.email) node.email = site.contact.email;
  return node;
}

export function personNode(p: Person): Node {
  const d = p.data;
  const sameAs = [d.orcid, ...d.links.map((l) => l.url)].filter(Boolean);
  const node: Node = {
    '@type': 'Person',
    '@id': ids.person(p.id),
    name: d.name,
    url: canonical(`/people/${p.id}/`),
    jobTitle: d.position,
    description: d.description,
    worksFor: { '@id': ids.lab },
    affiliation: [{ '@id': ids.department }, { '@id': ids.institution }],
    knowsAbout: [...d.expertise, ...d.interests],
  };
  if (d.honorificSuffix) node.honorificSuffix = d.honorificSuffix;
  if (sameAs.length) node.sameAs = sameAs;
  if (d.orcid) node.identifier = { '@type': 'PropertyValue', propertyID: 'ORCID', value: d.orcid };
  if (d.image.src) node.image = canonical(d.image.src);
  return node;
}

export function publicationNode(pub: Publication, labMemberIds: Record<string, string> = {}, keywords: string[] = []): Node {
  const d = pub.data;
  const identifiers: Node[] = [];
  if (d.doi) identifiers.push({ '@type': 'PropertyValue', propertyID: 'DOI', value: d.doi });
  if (d.pmid) identifiers.push({ '@type': 'PropertyValue', propertyID: 'PMID', value: d.pmid });
  if (d.pmcid) identifiers.push({ '@type': 'PropertyValue', propertyID: 'PMCID', value: d.pmcid });
  const node: Node = {
    '@type': 'ScholarlyArticle',
    '@id': ids.publication(pub.id),
    headline: d.title.replace(/\.$/, '').slice(0, 110),
    name: d.title.replace(/\.$/, ''),
    author: d.authors.map((a) => {
      const name = authorName(a);
      const memberId = labMemberIds[name];
      if (memberId) return { '@id': ids.person(memberId) };
      const { family, given } = splitName(name);
      return { '@type': 'Person', name, familyName: family, givenName: given };
    }),
    datePublished: d.date ? d.date.toISOString().slice(0, 10) : String(d.year),
    isPartOf: {
      '@type': 'Periodical',
      name: d.journal,
      ...(d.volume ? { volumeNumber: d.volume } : {}),
    },
    about: d.themes.map((t) => ({ '@id': ids.theme(t) })),
    // The page is a summary; the article itself lives at the DOI.
    url: d.doi ? `https://doi.org/${d.doi}` : canonical(`/publications/${pub.id}/`),
    mainEntityOfPage: canonical(`/publications/${pub.id}/`),
  };
  if (d.doi) node.sameAs = [`https://doi.org/${d.doi}`];
  if (identifiers.length) node.identifier = identifiers;
  if (d.pages) node.pagination = d.pages;
  if (d.status === 'preprint') node.creativeWorkStatus = 'Preprint';
  if (keywords.length) node.keywords = keywords;
  return node;
}

export function themeNode(t: Theme): Node {
  return {
    '@type': 'DefinedTerm',
    '@id': ids.theme(t.id),
    name: t.data.title,
    description: t.data.description,
    url: canonical(`/research/${t.id}/`),
    inDefinedTermSet: canonical('/research/'),
  };
}

export function resourceNode(r: Resource): Node {
  const d = r.data;
  const type = d.type === 'dataset' ? 'Dataset' : d.type === 'software' ? 'SoftwareSourceCode' : 'CreativeWork';
  const node: Node = {
    '@type': type,
    '@id': ids.resource(r.id),
    name: d.name,
    description: d.description,
    creator: { '@id': ids.lab },
    citation: d.publications.map((p) => ({ '@id': ids.publication(p) })),
  };
  if (d.url) node.url = d.url;
  if (d.doi) node.identifier = `https://doi.org/${d.doi}`;
  else if (d.accession) node.identifier = d.accession;
  if (d.license) node.license = d.license;
  if (type === 'SoftwareSourceCode' && d.repository) node.codeRepository = d.repository;
  return node;
}

/**
 * A dataset or code repository deposited for one or more publications.
 * Name, repository, accession and the citing papers are all visible on the
 * publication page and on Data & Tools.
 */
export function publicationDataNode(item: PublicationData): Node {
  const type = item.type === 'dataset' ? 'Dataset' : item.type === 'code' || item.type === 'software' ? 'SoftwareSourceCode' : 'CreativeWork';
  const titles = item.pubs.map((p) => `"${p.data.title.replace(/\.$/, '')}"`).join('; ');
  const node: Node = {
    '@type': type,
    '@id': ids.data(item.key),
    name: item.name,
    description: `${item.repository}${item.accession ? ` ${item.accession}` : ''}, deposited with ${titles} (${site.name}, ${site.institution.name}).`,
    url: item.url,
    creator: { '@id': ids.lab },
    citation: item.pubs.map((p) => ({ '@id': ids.publication(p.id) })),
  };
  const identifiers = [
    ...(item.accession ? [{ '@type': 'PropertyValue', propertyID: item.repository, value: item.accession }] : []),
    ...(item.doi ? [`https://doi.org/${item.doi}`] : []),
  ];
  if (identifiers.length) node.identifier = identifiers;
  if (item.license) node.license = item.license;
  if (type === 'Dataset') node.includedInDataCatalog = { '@type': 'DataCatalog', name: item.repository };
  if (type === 'SoftwareSourceCode') node.codeRepository = item.url;
  return node;
}

export function breadcrumbNode(items: { name: string; path: string }[]): Node {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: canonical(it.path),
    })),
  };
}

export function webPageNode(path: string, title: string, description: string, type = 'WebPage'): Node {
  return {
    '@type': type,
    '@id': canonical(path) + '#webpage',
    url: canonical(path),
    name: title,
    description,
    isPartOf: { '@id': ids.website },
    inLanguage: site.language,
  };
}

/** Wrap nodes into a single @graph document. */
export const graph = (nodes: Node[]) => ({ '@context': 'https://schema.org', '@graph': nodes });
