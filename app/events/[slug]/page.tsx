import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { InteractiveGrid } from "@/components/InteractiveGrid";
import { EventArrow } from "@/components/events/EventCard";
import { BARCODE_HEIGHT, barcodeBars } from "@/components/events/eventBarcode";
import { EVENTS, formatEventDate } from "@/components/events/eventData";
import "@/components/events/EventTicket.css";

export function generateStaticParams() {
  return EVENTS.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const event = EVENTS.find((item) => item.slug === slug);
  if (!event) notFound();
  return { title: `${event.title} | UOWD Tech Club`, description: event.summary };
}

const pad = (n: number) => String(n).padStart(2, "0");

export default async function EventPage({ params }: PageProps<"/events/[slug]">) {
  const { slug } = await params;
  const event = EVENTS.find((item) => item.slug === slug);
  if (!event) notFound();

  // Time and place have not been supplied for any event yet.
  const fields = [
    { label: "Date", value: <time dateTime={event.date}>{formatEventDate(event.date)}</time> },
    { label: "Time", value: "TBA" },
    { label: "Location", value: "TBA" },
    { label: "Seat", value: "Open" },
  ];

  // The title and summary each keep to one line, scaled down by their length
  // when they would not fit, so every event's ticket is the same height.
  const fit = { "--title-chars": event.title.length, "--lead-chars": event.summary.length } as CSSProperties;

  return (
    <main className="utc-events-page">
      <InteractiveGrid />
      <div className="utc-events-container utc-ticket-page">
        <Link href="/events" className="utc-ticket-back"><EventArrow back /> All events</Link>

        {/* The event as a ticket: poster stub, details, and a barcode strip. */}
        <div className="utc-ticket-shadow">
          <article className="utc-ticket" aria-labelledby="utc-ticket-title" style={fit}>
            <div className="utc-ticket-stub">
              <Image
                src={`/images/events/posters/${event.slug}.webp`}
                alt={`${event.title} ${event.type.toLowerCase()} poster`}
                width={900}
                height={1350}
                sizes="(max-width: 900px) 60vw, 18rem"
                priority
              />
            </div>
            <div className="utc-ticket-main">
              <p className="utc-ticket-eyebrow">&gt;_ {event.type} / {event.topic}</p>
              <h1 id="utc-ticket-title" className="utc-ticket-title">{event.title}</h1>
              <p className="utc-ticket-lead">{event.summary}</p>
              <dl className="utc-ticket-fields">
                {fields.map((field) => (
                  <div key={field.label}>
                    <dt>{field.label}</dt>
                    <dd>{field.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="utc-ticket-strip" aria-hidden="true">
              {/* Scissors on the dashed line: the strip tears off like a real ticket's. */}
              <svg className="utc-ticket-scissors" viewBox="0 0 24 24">
                <circle cx="6" cy="6" r="3" />
                <circle cx="6" cy="18" r="3" />
                <path d="M8.12 8.12 12 12M20 4 8.12 15.88M14.8 14.8 20 20" />
              </svg>
              <svg className="utc-ticket-barcode" viewBox={`0 0 82 ${BARCODE_HEIGHT}`} preserveAspectRatio="none">
                {barcodeBars(event.slug).map((bar) => (
                  <rect key={bar.y} x="0" y={bar.y} width="82" height={bar.height} />
                ))}
              </svg>
              <span>Admit one</span>
            </div>
          </article>
        </div>

        {/* No booking link has been supplied yet, so the button waits inert until one is. */}
        {event.registerUrl ? (
          <a href={event.registerUrl} className="utc-ticket-register">
            Register interest <span aria-hidden="true">→</span>
          </a>
        ) : (
          <a className="utc-ticket-register" aria-disabled="true" title="Registration opens soon">
            Register interest <span aria-hidden="true">→</span>
          </a>
        )}

        <div className="utc-ticket-info">
          <section aria-labelledby="utc-ticket-about">
            <h2 id="utc-ticket-about" className="utc-ticket-about-title">About this session</h2>
            <p className="utc-ticket-about-text">{event.description}</p>
          </section>
          <section className="utc-ticket-steps" aria-labelledby="utc-ticket-steps-title">
            <h2 id="utc-ticket-steps-title" className="utc-ticket-steps-title">What you’ll do</h2>
            <ol>
              {event.steps.map((step, index) => (
                <li key={step}>
                  <span className="utc-ticket-step-number" aria-hidden="true">{pad(index + 1)}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </main>
  );
}
