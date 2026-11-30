"use client";

import { AnimatePresence, motion, useReducedMotion, type PanInfo, type TargetAndTransition, type Transition } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { STARTUP_INTRO_FINISHED_EVENT } from "@/components/site/motionEvents";
import { EVENTS, formatEventDate } from "./eventData";
import { FAN_SIZE, depthOf, fanPose, fanWidth, spreadFor, stepBetween, wrapsDuringMove } from "./eventDeckLayout";
import "./EventDeck.css";

const COUNT = EVENTS.length;
const MAX_CARD = 480;
const SPRING: Transition = { type: "spring", stiffness: 170, damping: 24, mass: 0.9 };
// The deal round the front of the deck: out, then in at its new place.
const DEAL: Transition = { duration: 0.72, ease: [0.65, 0, 0.35, 1], times: [0, 0.45, 1] };
const SETTLE_MS = 800;

const pad = (n: number) => String(n).padStart(2, "0");

/** True once the startup intro has handed the page over, so the deal isn't spent under it. */
function useIntroDone() {
  const [done, setDone] = useState(false);
  useEffect(() => {
    // The intro marks itself as playing a frame or two after hydration.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (!document.querySelector(".startup-intro[data-playing]")) setDone(true);
      });
    });
    const finish = () => setDone(true);
    window.addEventListener(STARTUP_INTRO_FINISHED_EVENT, finish);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(STARTUP_INTRO_FINISHED_EVENT, finish);
    };
  }, []);
  return done;
}

/** The deck's width and the window's height, to size the cards from. */
function useStageSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setSize({ width: element.clientWidth, height: window.innerHeight });
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  return [ref, size] as const;
}

function DeckDetails({ index, title, type, date }: { index: number; title: string; type: string; date: string }) {
  return (
    <>
      <p className="utc-deck-index" aria-hidden="true">{pad(index + 1)}</p>
      <h2 className="utc-deck-title">{title}</h2>
      <p className="utc-deck-meta">
        {type} / <time dateTime={date}>{formatEventDate(date)}</time>
      </p>
    </>
  );
}

export function EventDeck() {
  const router = useRouter();
  const reduced = useReducedMotion() ?? false;
  const play = useIntroDone();
  const [stageRef, stage] = useStageSize();
  // `previous` is where the deck was before the latest move; it decides which
  // cards travel round the front. Once a move has settled the two agree again.
  const [{ active, previous }, setDeck] = useState({ active: 0, previous: 0 });
  // Next keeps this page alive (React <Activity>) while another page is open,
  // and the details block comes back reset to its hidden starting pose. A new
  // key each time the page is shown again lets it play its entrance instead.
  const [visit, setVisit] = useState(0);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisit((count) => count + 1));
    return () => cancelAnimationFrame(frame);
  }, []);

  const go = useCallback((to: number) => {
    setDeck((deck) => {
      const next = ((to % COUNT) + COUNT) % COUNT;
      return next === deck.active ? deck : { active: next, previous: deck.active };
    });
  }, []);

  useEffect(() => {
    if (active === previous) return;
    const timer = window.setTimeout(() => setDeck((deck) => ({ ...deck, previous: deck.active })), SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [active, previous]);

  const compact = stage.width > 0 && stage.width < 560;
  const spread = spreadFor(compact);
  const cardW = stage.width
    ? Math.round(Math.min(MAX_CARD, stage.width / fanWidth(COUNT, spread), stage.height * 0.65 * 0.75))
    : 0;
  const cardH = Math.round((cardW * 4) / 3);
  const step = stepBetween(previous, active, COUNT);
  const event = EVENTS[active];
  const href = `/events/${event.slug}`;

  function onKeyDown(keyEvent: KeyboardEvent<HTMLDivElement>) {
    if (keyEvent.key === "ArrowRight") go(active + 1);
    else if (keyEvent.key === "ArrowLeft") go(active - 1);
    else return;
    keyEvent.preventDefault();
  }

  function onDragEnd(_: unknown, info: PanInfo) {
    const flick = cardW * 0.18;
    if (info.offset.x < -flick || info.velocity.x < -450) go(active + 1);
    else if (info.offset.x > flick || info.velocity.x > 450) go(active - 1);
  }

  function cardTarget(index: number): TargetAndTransition {
    const depth = depthOf(index, active, COUNT);
    const pose = fanPose(depth, spread);
    const x = pose.x * cardW;
    const zIndex = COUNT - depth;

    const opacity = pose.shown ? 1 : 0;

    if (!play) {
      return { x: x + cardW * 0.7, rotate: pose.rotate + 10, scale: pose.scale, opacity: 0, zIndex, transition: { duration: 0 } };
    }

    if (!reduced && wrapsDuringMove(depthOf(index, previous, COUNT), step, COUNT)) {
      // Forward: the top card is thrown out to the left and dealt onto the
      // back. Back: a card from the back swings out and round to the front.
      // Its layer only changes once it is clear of the deck.
      return {
        x: [null, -cardW * 0.85, x],
        rotate: [null, -12, pose.rotate],
        scale: [null, 0.9, pose.scale],
        opacity: [null, 0, opacity],
        zIndex,
        transition: { ...DEAL, zIndex: { delay: DEAL.duration! * 0.45, duration: 0 } },
      };
    }

    return {
      x,
      rotate: pose.rotate,
      scale: pose.scale,
      opacity,
      zIndex,
      transition: reduced
        ? { duration: 0.2 }
        : { ...SPRING, opacity: { duration: 0.3 }, zIndex: { duration: 0 }, delay: previous === active && depth ? depth * 0.07 : 0 },
    };
  }

  const cut = { "--deck-cut": compact ? "1rem" : "1.5rem" } as CSSProperties;

  return (
    <section
      className="utc-deck"
      aria-roledescription="carousel"
      aria-label="Upcoming events"
      onKeyDown={onKeyDown}
      style={cut}
    >
      <div className="utc-deck-copy">
        <p className="utc-events-eyebrow">&gt;_ THE CLUB CALENDAR / UPCOMING</p>

        {/* Every event's details sit invisibly in the same spot, so this area
            is always as tall as the longest title and the controls below never
            move. The current event's details sit on top, centred in it. */}
        <div className="utc-deck-details-frame">
          {EVENTS.map((item, index) => (
            <div key={item.slug} className="utc-deck-details utc-deck-sizer" aria-hidden="true">
              <DeckDetails index={index} title={item.title} type={item.type} date={item.date} />
            </div>
          ))}
          <AnimatePresence mode="wait" initial={false} custom={step}>
            <motion.div
              key={`${visit}-${active}`}
              className="utc-deck-details utc-deck-current"
              custom={step}
              variants={{
                enter: (dir: number) => ({ opacity: 0, y: dir < 0 ? -18 : 18 }),
                shown: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
                leave: (dir: number) => ({ opacity: 0, y: dir < 0 ? 14 : -14, transition: { duration: 0.16 } }),
              }}
              initial="enter"
              animate={play ? "shown" : "enter"}
              exit="leave"
            >
              <DeckDetails index={active} title={event.title} type={event.type} date={event.date} />
            </motion.div>
          </AnimatePresence>
        </div>

        <motion.div
          className="utc-deck-actions"
          initial={{ opacity: 0, y: 16 }}
          animate={play ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.5, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <Link href={href} className="utc-deck-cta">
            View event <span aria-hidden="true">→</span>
          </Link>
          <div className="utc-deck-controls">
            <div className="utc-deck-dots" role="group" aria-label="Choose an event">
              {EVENTS.map((item, index) => (
                <button
                  type="button"
                  key={item.slug}
                  className="utc-deck-dot"
                  aria-label={`${item.title}, ${formatEventDate(item.date)}`}
                  aria-current={index === active ? "true" : undefined}
                  onClick={() => go(index)}
                />
              ))}
            </div>
            <div className="utc-deck-arrows">
              <button type="button" className="utc-deck-arrow" aria-label="Previous event" onClick={() => go(active - 1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
              </button>
              <button type="button" className="utc-deck-arrow" aria-label="Next event" onClick={() => go(active + 1)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
              </button>
            </div>
          </div>
        </motion.div>

        <p className="sr-only" aria-live="polite">
          {`Event ${active + 1} of ${COUNT}: ${event.title}, ${formatEventDate(event.date)}`}
        </p>
      </div>

      <div ref={stageRef} className="utc-deck-stage" style={{ height: cardH || undefined }}>
        {cardW > 0 && EVENTS.map((item, index) => {
          const depth = depthOf(index, active, COUNT);
          const top = depth === 0;
          return (
            <motion.div
              key={item.slug}
              className="utc-deck-card"
              data-top={top || undefined}
              initial={false}
              animate={cardTarget(index)}
              drag={top && play ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.45}
              dragSnapToOrigin
              onDragEnd={onDragEnd}
              whileHover={top ? { y: -4 } : { y: -10 }}
              onTap={() => (top ? router.push(href) : go(index))}
              aria-hidden={!top}
              style={{ width: cardW, height: cardH, pointerEvents: depth < FAN_SIZE ? undefined : "none" }}
            >
              <div className="utc-deck-face">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/images/events/posters/${item.slug}.webp`}
                  alt={top ? `${item.title} ${item.type.toLowerCase()} poster` : ""}
                  draggable={false}
                  loading={index < 2 ? "eager" : "lazy"}
                />
                <motion.span
                  className="utc-deck-shade"
                  aria-hidden="true"
                  initial={false}
                  animate={{ opacity: fanPose(depth, spread).shade }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
