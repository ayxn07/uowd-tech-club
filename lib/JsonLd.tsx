import { SITE_DESCRIPTION, SITE_NAME, SITE_SHORT_NAME, SITE_URL, absoluteUrl } from "./site";

// Structured data for search engines, as JSON-LD. `<` is escaped so a value
// can never close the script tag early.
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** The club, as the organisation behind the site and its articles. */
export const ORGANIZATION = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: SITE_SHORT_NAME,
  url: absoluteUrl("/"),
  logo: absoluteUrl("/icon.svg"),
  description: SITE_DESCRIPTION,
  parentOrganization: {
    "@type": "CollegeOrUniversity",
    name: "University of Wollongong in Dubai",
  },
};

/** The home page's graph: the club and the website. */
export const SITE_GRAPH = {
  "@context": "https://schema.org",
  "@graph": [
    ORGANIZATION,
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: absoluteUrl("/"),
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      inLanguage: "en",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
};
