/**
 * JSON-LD (Schema.org) builders with persistent @id values.
 * Entity ids are stable URLs on the canonical origin with a fragment, e.g.
 *   https://www.rancenault.com/#lab
 *   https://www.rancenault.com/people/rance-nault/#person
 * Structured data must describe only what is visible on the page.
 */
import { site, canonical } from './site';
import { authorName, splitName } from './citations';
import { isFormer, personDescription, type Publication, type Person, type Theme, type Product, type Funding } from './content';

type Node = Record<string, unknown>;

export const ids = {
  website: canonical('/#website'),
  lab: canonical('/#lab'),
  institution: canonical('/#msu'),
  department: canonical('/#department'),
  person: (id: string) => canonical(`/people/${id}/#person`),
  publication: (id: string) => canonical(`/publications/${id}/#article`),
  theme: (id: string) => canonical(`/research/${id}/#topic`),
  data: (key: string) => canonical(`/data-tools/#data-${key}`),
  grant: (id: string) => canonical(`/funding/#${id}`),
};

/** A funding record as a MonetaryGrant (used on /funding/ and on publications). */
export function grantNode(g: Funding, fundedItem?: string): Node {
  return {
    '@type': 'MonetaryGrant',
    '@id': ids.grant(g.id),
    name: g.data.title,
    ...(g.data.award ? { identifier: g.data.award } : {}),
    funder: { '@type': 'Organization', name: g.data.funder },
    ...(g.data.url ? { url: g.data.url } : {}),
    ...(fundedItem ? { fundedItem: { '@id': fundedItem } } : {}),
  };
}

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
  const former = isFormer(p);
  const node: Node = {
    '@type': 'Person',
    '@id': ids.person(p.id),
    name: d.name,
    url: canonical(`/people/${p.id}/`),
    description: personDescription(p, site.name),
    knowsAbout: [...d.expertise, ...d.interests],
  };
  if (former) {
    // Former members: linked to the lab as alumni, not as current staff.
    node.alumniOf = [{ '@id': ids.lab }];
  } else {
    node.jobTitle = d.position;
    node.worksFor = { '@id': ids.lab };
    node.affiliation = [{ '@id': ids.department }, { '@id': ids.institution }];
  }
  if (d.honorificSuffix) node.honorificSuffix = d.honorificSuffix;
  if (sameAs.length) node.sameAs = sameAs;
  if (d.orcid) node.identifier = { '@type': 'PropertyValue', propertyID: 'ORCID', value: d.orcid };
  if (d.image?.src) node.image = canonical(d.image.src);
  if (d.awards.length) {
    node.award = d.awards.map((a) =>
      [a.title, [a.awarder, a.year].filter(Boolean).join(', ')].filter(Boolean).join(' — '),
    );
  }
  return node;
}

export function publicationNode(
  pub: Publication,
  labMemberIds: Record<string, string> = {},
  keywords: string[] = [],
  funding: { ref: string; grant?: Funding }[] = [],
): Node {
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
  if (funding.length) {
    node.funding = funding.map(({ ref, grant }) => (grant ? grantNode(grant) : { '@type': 'MonetaryGrant', name: ref }));
  }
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

/**
 * A research product (dataset, code, standard or data portal). Every field
 * comes from the product list visible on Data & Tools. The PI is recorded as
 * a contributor; products are not attributed to the lab as sole creator.
 */
export function productNode(p: Product): Node {
  const type = p.category === 'software' ? 'SoftwareSourceCode' : p.category === 'portal' ? 'DataCatalog' : p.category === 'dataset' ? 'Dataset' : 'CreativeWork';
  const where = [p.repository, p.accession].filter(Boolean).join(' ');
  const node: Node = {
    '@type': type,
    '@id': ids.data(p.key),
    name: p.name,
    description: p.description || `${p.type}${where ? ` in ${where}` : ''}${p.pubs.length ? `, associated with ${p.pubs.map((x) => `"${x.data.title.replace(/\.$/, '')}"`).join('; ')}` : ''}.`,
    contributor: { '@id': ids.person(site.pi.id) },
  };
  if (p.url) node.url = p.url;
  const identifiers: unknown[] = [];
  if (p.accession) identifiers.push({ '@type': 'PropertyValue', propertyID: p.repository || 'accession', value: p.accession });
  if (p.doi) identifiers.push(`https://doi.org/${p.doi}`);
  if (identifiers.length) node.identifier = identifiers;
  if (p.released) node.datePublished = p.released;
  if (p.version) node.version = p.version;
  if (p.keywords.length) node.keywords = p.keywords;
  const citations = [...p.pubs.map((x) => ({ '@id': ids.publication(x.id) })), ...p.externalPubs.map((e) => e.url)];
  if (citations.length) node.citation = citations;
  if (type === 'Dataset' && p.repository) node.includedInDataCatalog = { '@type': 'DataCatalog', name: p.repository };
  if (type === 'SoftwareSourceCode' && p.url) node.codeRepository = p.url;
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
