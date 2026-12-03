import type { Metadata } from "next";
import { SITE_NAME } from "./site";

type PageMetadata = {
  /** The page's own title; the root layout's template adds " | UOWD Tech Club". */
  title: string;
  description: string;
  /** The page's path, e.g. "/events", for its canonical URL. */
  path: string;
  type?: "website" | "article";
  /** For articles: when it was published, as an ISO date. */
  publishedTime?: string;
};

// Metadata objects merge shallowly, so a page that sets `openGraph` replaces
// the root layout's. Each page builds its whole set here. Open Graph and
// Twitter images come from the opengraph-image files and need no entry.
export function pageMetadata({ title, description, path, type = "website", publishedTime }: PageMetadata): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "en_AE",
      url: path,
      title: fullTitle,
      description,
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}
