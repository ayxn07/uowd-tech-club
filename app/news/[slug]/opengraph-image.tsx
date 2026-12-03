import { notFound } from "next/navigation";
import { MORE_STORIES, formatNewsDate } from "@/components/news/newsContent";
import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/og";

// Each story's link preview: its title and date. Made at build time.
export const alt = "UOWD Tech Club news story";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return MORE_STORIES.map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = MORE_STORIES.find((item) => item.slug === slug);
  if (!story) notFound();
  return ogImage({
    kicker: ">_ News",
    title: story.title,
    footer: `${formatNewsDate(story.date)} / UOWD Tech Club`,
  });
}
