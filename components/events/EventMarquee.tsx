import Image from "next/image";
import Link from "next/link";
import { EVENTS, formatEventDate, type ClubEvent } from "./eventData";
import "./EventMarquee.css";

function MarqueeItems({ events, copy }: { events: readonly ClubEvent[]; copy: boolean }) {
  return (
    <ul className="utc-marquee-group" aria-hidden={copy || undefined}>
      {events.map((event) => (
        <li key={event.slug} className="utc-marquee-item">
          <Link href={`/events/${event.slug}`} className="utc-marquee-link" tabIndex={copy ? -1 : undefined}>
            <Image
              src={`/images/events/posters/${event.slug}.webp`}
              alt=""
              width={900}
              height={1350}
              sizes="4rem"
              className="utc-marquee-poster"
            />
            <span className="utc-marquee-title">{event.title}</span>
            <time className="utc-marquee-date" dateTime={event.date}>{formatEventDate(event.date)}</time>
          </Link>
          <span className="utc-marquee-separator" aria-hidden="true">&gt;_</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The other upcoming events, scrolling past in a band: from the one after
 * `current` round to the one before it. The list is drawn twice so the band
 * loops without a gap; the second copy is hidden from assistive tech.
 */
export function EventMarquee({ current }: { current: string }) {
  const at = EVENTS.findIndex((event) => event.slug === current);
  const others = EVENTS.slice(at + 1).concat(EVENTS.slice(0, Math.max(at, 0)));
  if (!others.length) return null;

  return (
    <section className="utc-marquee" aria-label="More upcoming events">
      <div className="utc-marquee-track">
        <MarqueeItems events={others} copy={false} />
        <MarqueeItems events={others} copy />
      </div>
    </section>
  );
}
