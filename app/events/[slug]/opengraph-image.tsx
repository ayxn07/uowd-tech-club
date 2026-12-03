import { notFound } from "next/navigation";
import { EVENTS, formatEventDate } from "@/components/events/eventData";
import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/og";

// Each event's link preview: its kind, title and date, with its poster's
// colour in the corner. Made at build time for every event.
export const alt = "UOWD Tech Club event";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return EVENTS.map(({ slug }) => ({ slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = EVENTS.find((item) => item.slug === slug);
  if (!event) notFound();
  return ogImage({
    kicker: `>_ ${event.type} / ${event.topic}`,
    title: event.title,
    footer: `${formatEventDate(event.date)} / UOWD Tech Club`,
    accent: event.accent,
  });
}
