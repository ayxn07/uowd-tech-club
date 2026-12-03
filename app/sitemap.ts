import type { MetadataRoute } from "next";
import { EVENTS } from "@/components/events/eventData";
import { MORE_STORIES, storyHref } from "@/components/news/newsContent";
import { absoluteUrl } from "@/lib/site";

// Every page of the site, served at /sitemap.xml. Made at build time from the
// same lists the pages are, so a new event or story is listed with no edit.
// Dated pages carry their own date; the section pages carry none, as none is
// known (the build time would claim a change on every deploy).
export default function sitemap(): MetadataRoute.Sitemap {
  const sections: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/events"), changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/news"), changeFrequency: "weekly", priority: 0.8 },
    { url: absoluteUrl("/about"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/teams"), changeFrequency: "monthly", priority: 0.7 },
    { url: absoluteUrl("/gallery"), changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/contact"), changeFrequency: "yearly", priority: 0.5 },
  ];

  const events: MetadataRoute.Sitemap = EVENTS.map((event) => ({
    url: absoluteUrl(`/events/${event.slug}`),
    lastModified: event.date,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const stories: MetadataRoute.Sitemap = MORE_STORIES.map((story) => ({
    url: absoluteUrl(storyHref(story.slug)),
    lastModified: story.date,
    changeFrequency: "yearly",
    priority: 0.6,
    images: [absoluteUrl(story.photo.src)],
  }));

  return [...sections, ...events, ...stories];
}
