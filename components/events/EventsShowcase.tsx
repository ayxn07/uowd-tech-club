"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { HoverExpand_001, type ExpandItem } from "@/components/ui/expand-on-hover";
import { STARTUP_INTRO_FINISHED_EVENT } from "@/components/site/motionEvents";
import { EVENTS, formatEventDate } from "./eventData";

const ITEMS: ExpandItem[] = EVENTS.map((event) => ({
  src: `/images/events/posters/${event.slug}.webp`,
  alt: `${event.title} ${event.type.toLowerCase()} poster`,
  code: `${event.type} / ${formatEventDate(event.date)}`,
  // The posters carry their own titles, so the overlay doesn't repeat them.
  meta: event.summary,
  action: "View event",
}));

// The upcoming workshops as hover-to-open posters. Opening the open poster
// goes to that event's page.
export function EventsShowcase() {
  const router = useRouter();
  const [play, setPlay] = useState(false);

  // Hold the entrance until the startup intro has handed over the page. The
  // intro marks itself as playing a frame or two after hydration.
  useEffect(() => {
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (!document.querySelector(".startup-intro[data-playing]")) setPlay(true);
      });
    });
    const start = () => setPlay(true);
    window.addEventListener(STARTUP_INTRO_FINISHED_EVENT, start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(STARTUP_INTRO_FINISHED_EVENT, start);
    };
  }, []);

  return (
    <HoverExpand_001
      images={ITEMS}
      align="start"
      play={play}
      onSelect={(index) => router.push(`/events/${EVENTS[index].slug}`)}
    />
  );
}
