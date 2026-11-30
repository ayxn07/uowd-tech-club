import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { EVENTS, type ClubEvent } from "./eventData";
import "./EventMarquee.css";

// Each copy of the list repeats the posters until it holds at least this
// many, so it is wider than any screen and the band never shows an end.
const MIN_POSTERS = 16;
// Seconds each poster takes to pass, so the speed holds whatever the count.
const SECONDS_PER_POSTER = 3.3;

function MarqueeItems({ events, count, copy }: { events: readonly ClubEvent[]; count: number; copy: boolean }) {
  return (
    <ul className="utc-marquee-group" aria-hidden={copy || undefined}>
      {events.map((event, index) => {
        // Only the first run of the first copy is read out and reachable by keyboard.
        const repeat = copy || index >= count;
        return (
          <li key={`${event.slug}-${index}`} className="utc-marquee-item" aria-hidden={(!copy && repeat) || undefined}>
            <Link href={`/events/${event.slug}`} className="utc-marquee-link" tabIndex={repeat ? -1 : undefined}>
              <Image
                src={`/images/events/posters/${event.slug}.webp`}
                alt={`${event.title} ${event.type.toLowerCase()} poster`}
                width={900}
                height={1350}
                sizes="12rem"
                className="utc-marquee-poster"
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The other upcoming events' posters, scrolling past endlessly in a band:
 * from the one after `current` round to the one before it, over and over.
 * The list is drawn twice, each copy as wide as the screen or more, so
 * moving the track by one copy's width loops without a seam.
 */
export function EventMarquee({ current }: { current: string }) {
  const at = EVENTS.findIndex((event) => event.slug === current);
  const others = EVENTS.slice(at + 1).concat(EVENTS.slice(0, Math.max(at, 0)));
  if (!others.length) return null;
  const run = Array.from({ length: Math.ceil(MIN_POSTERS / others.length) }, () => others).flat();
  const speed = { "--marquee-duration": `${(run.length * SECONDS_PER_POSTER).toFixed(1)}s` } as CSSProperties;

  return (
    // The space below sits inside the wrapper, so the page (and its grid)
    // reaches down to the footer rather than the gap falling outside it.
    <div className="utc-marquee-wrap">
      <section className="utc-marquee" aria-label="More upcoming events" style={speed}>
        <div className="utc-marquee-track">
          <MarqueeItems events={run} count={others.length} copy={false} />
          <MarqueeItems events={run} count={others.length} copy />
        </div>
      </section>
    </div>
  );
}
