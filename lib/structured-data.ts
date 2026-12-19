import { bio, expertise, profile, qualifications } from "@/content/portfolio";
import { absoluteUrl, hasSiteUrl } from "@/lib/site-url";

/**
 * Brief §12.2: schema.org data from controlled content only. Nodes share
 * stable @ids so search engines read one connected entity graph:
 * WebSite → ProfilePage → Person → Organization.
 *
 * Portfolio URL, portrait, and sameAs appear only once real values exist;
 * the company homepage is an affiliation, never a sameAs profile. Phone and
 * email are left out until the owner opts in to having them indexed.
 */

type Node = Record<string, unknown>;

export const ids = {
  website: absoluteUrl("/#website"),
  person: absoluteUrl("/#person"),
  organization: absoluteUrl("/#organization"),
};

const universities = [...new Set(qualifications.map((q) => q.institution).filter((name) => /university/i.test(name)))];

function personNode(): Node {
  const sameAs = [profile.linkedinUrl].filter((url): url is string => Boolean(url));
  return {
    "@type": "Person",
    "@id": ids.person,
    name: profile.name,
    givenName: profile.name.split(" ")[0],
    familyName: profile.name.split(" ").slice(1).join(" "),
    jobTitle: profile.role,
    description: bio.short,
    worksFor: { "@id": ids.organization },
    address: { "@type": "PostalAddress", addressLocality: "Colombo", addressCountry: "LK" },
    nationality: { "@type": "Country", name: "Sri Lanka" },
    knowsLanguage: profile.languages,
    knowsAbout: expertise.flatMap((group) => group.items.map((item) => item.area)),
    alumniOf: universities.map((name) => ({ "@type": "CollegeOrUniversity", name })),
    hasCredential: qualifications.map((qualification) => ({
      "@type": "EducationalOccupationalCredential",
      name: qualification.title,
      recognizedBy: { "@type": "Organization", name: qualification.institution },
    })),
    ...(hasSiteUrl && { url: absoluteUrl("/") }),
    ...(hasSiteUrl && profile.portrait && { image: absoluteUrl(profile.portrait) }),
    ...(sameAs.length > 0 && { sameAs }),
  };
}

function organizationNode(): Node {
  return {
    "@type": "Organization",
    "@id": ids.organization,
    name: profile.company,
    url: profile.companyUrl,
    founder: { "@id": ids.person },
    address: { "@type": "PostalAddress", addressLocality: "Colombo", addressCountry: "LK" },
  };
}

function websiteNode(): Node {
  return {
    "@type": "WebSite",
    "@id": ids.website,
    name: profile.name,
    url: absoluteUrl("/"),
    inLanguage: "en",
    publisher: { "@id": ids.person },
    about: { "@id": ids.person },
  };
}

/** Homepage: a profile page whose main entity is Mahesh (Google ProfilePage). */
export function homeGraph(): Node {
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(),
      {
        "@type": "ProfilePage",
        "@id": absoluteUrl("/#webpage"),
        url: absoluteUrl("/"),
        name: `${profile.name} — ${profile.title}`,
        isPartOf: { "@id": ids.website },
        mainEntity: { "@id": ids.person },
        inLanguage: "en",
      },
      personNode(),
      organizationNode(),
    ],
  };
}

/**
 * Inner pages: a WebPage in the same site, about Mahesh, with a breadcrumb
 * trail. `crumbs` excludes Home, which is always first.
 */
export function pageGraph({
  path,
  name,
  description,
  crumbs,
  type = "WebPage",
}: {
  path: string;
  name: string;
  description: string;
  crumbs: { name: string; path: string }[];
  type?: string;
}): Node {
  const trail = [{ name: "Home", path: "/" }, ...crumbs];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": type,
        "@id": absoluteUrl(`${path}#webpage`),
        url: absoluteUrl(path),
        name,
        description,
        isPartOf: { "@id": ids.website },
        about: { "@id": ids.person },
        breadcrumb: { "@id": absoluteUrl(`${path}#breadcrumb`) },
        inLanguage: "en",
      },
      {
        "@type": "BreadcrumbList",
        "@id": absoluteUrl(`${path}#breadcrumb`),
        itemListElement: trail.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: absoluteUrl(crumb.path),
        })),
      },
    ],
  };
}
