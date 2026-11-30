"use client";

import { animate, motion, useMotionValue, useReducedMotion, type AnimationPlaybackControls } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { BARCODE_HEIGHT, barcodeBars } from "./eventBarcode";
import { tearClips } from "./ticketTear";

// How far the strip is pulled before it tears off, and how long after it
// tears the page waits before going to the registration form.
const TEAR_AT = 120;
const REDIRECT_MS = 1000;
// Teeth along the torn edge.
const TEETH = 28;
const SPRING = { type: "spring", stiffness: 420, damping: 22 } as const;
const STACKED = "(max-width: 900px)";

// The scissors' start along the cut line, and the gap they keep from its far end.
const SCISSORS_INSET = 44;

type Pull = { id: number; x: number; y: number; stacked: boolean; moved: boolean; travel: number };

/**
 * The event as a ticket: the body (passed in as children) and a barcode strip
 * past a dashed cut line. Dragging the strip away peels it off the body from
 * one end while the scissors run along the cut line, cutting as it goes;
 * pulled far enough, it tears off along a ragged edge and falls away,
 * and a second later the page goes to the event's registration form. Side by
 * side the strip is pulled to the right; stacked on small screens, it hangs
 * below the body and is pulled down. Enter or Space tears it from the keyboard.
 */
export function EventTicket({
  slug,
  title,
  registerUrl,
  style,
  children,
}: {
  slug: string;
  title: string;
  registerUrl: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const reduced = useReducedMotion() ?? false;
  const [torn, setTorn] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useMotionValue(0);
  const opacity = useMotionValue(1);
  // How far along the cut line the scissors have run.
  const cut = useMotionValue(0);
  const strip = useRef<HTMLDivElement>(null);
  const pull = useRef<Pull | null>(null);
  const running = useRef<AnimationPlaybackControls[]>([]);
  const bars = useMemo(() => barcodeBars(slug), [slug]);
  const clips = useMemo(() => tearClips(TEETH), []);

  const play = useCallback((controls: AnimationPlaybackControls[]) => {
    running.current.forEach((control) => control.stop());
    running.current = controls;
  }, []);

  const settle = useCallback(() => {
    play([animate(x, 0, SPRING), animate(y, 0, SPRING), animate(rotate, 0, SPRING), animate(cut, 0, SPRING)]);
  }, [play, x, y, rotate, cut]);

  /** How far the scissors run: the length of the cut line, less their insets. */
  const travelFor = useCallback((stacked: boolean) => {
    const box = strip.current?.getBoundingClientRect();
    return box ? Math.max(0, (stacked ? box.width : box.height) - SCISSORS_INSET * 2) : 0;
  }, []);

  const tear = useCallback(() => {
    if (torn) return;
    pull.current = null;
    setTorn(true);
    if (reduced) {
      play([animate(opacity, 0, { duration: 0.3 })]);
      return;
    }
    // The scissors finish the cut, and the strip, torn free, drops away,
    // turning as it goes, and fades out.
    const stacked = window.matchMedia(STACKED).matches;
    const fall = { duration: 0.85, ease: [0.45, 0, 0.9, 0.6] } as const;
    play([
      animate(cut, travelFor(stacked), { duration: 0.15, ease: "easeOut" }),
      animate(x, x.get() + (stacked ? 40 : 150), fall),
      animate(y, y.get() + (stacked ? 220 : 260), fall),
      animate(rotate, stacked ? -16 : 26, fall),
      animate(opacity, 0, { duration: 0.45, delay: 0.4 }),
    ]);
  }, [torn, reduced, play, x, y, rotate, opacity, cut, travelFor]);

  // A second after the tear, off to the form.
  useEffect(() => {
    if (!torn) return;
    const timer = window.setTimeout(() => window.location.assign(registerUrl), REDIRECT_MS);
    return () => window.clearTimeout(timer);
  }, [torn, registerUrl]);

  // Coming back from the form restores the page as it was left, torn; mend it.
  useEffect(() => {
    const mend = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      play([]);
      setTorn(false);
      x.set(0);
      y.set(0);
      rotate.set(0);
      opacity.set(1);
      cut.set(0);
    };
    window.addEventListener("pageshow", mend);
    return () => window.removeEventListener("pageshow", mend);
  }, [play, x, y, rotate, opacity, cut]);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (torn || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    play([]);
    const stacked = window.matchMedia(STACKED).matches;
    pull.current = { id: event.pointerId, x: event.clientX, y: event.clientY, stacked, moved: false, travel: travelFor(stacked) };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = pull.current;
    if (!current || current.id !== event.pointerId) return;
    const distance = Math.max(0, current.stacked ? event.clientY - current.y : event.clientX - current.x);
    if (distance > 4) current.moved = true;
    const progress = distance / TEAR_AT;
    if (progress >= 1) {
      tear();
      return;
    }
    // The far end lifts first, as paper peels from a perforation: the strip
    // turns about the corner still holding on, while the scissors run along
    // the cut line, as far as the tear has gone.
    rotate.set(current.stacked ? -progress * 6 : progress * 9);
    cut.set(progress * current.travel);
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const current = pull.current;
    if (!current || current.id !== event.pointerId) return;
    pull.current = null;
    if (current.moved || reduced) {
      settle();
      return;
    }
    // A tap without a pull: peel back a touch to show it comes away.
    const stacked = current.stacked;
    play([
      animate(rotate, stacked ? [0, -3, 0] : [0, 4, 0], { duration: 0.5, ease: "easeInOut" }),
      animate(stacked ? y : x, [0, 6, 0], { duration: 0.5, ease: "easeInOut" }),
    ]);
  }

  function onPointerCancel() {
    if (!pull.current) return;
    pull.current = null;
    settle();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    tear();
  }

  const outlines = {
    ...style,
    "--clip-body-side": clips.bodySide,
    "--clip-strip-side": clips.stripSide,
    "--clip-body-stacked": clips.bodyStacked,
    "--clip-strip-stacked": clips.stripStacked,
  } as CSSProperties;

  return (
    <article className="utc-ticket" aria-labelledby="utc-ticket-title" data-torn={torn || undefined} style={outlines}>
      <div className="utc-ticket-body">{children}</div>

      {/* Scissors on the dashed line, pointing along it: the strip tears off
          like a real ticket's, and they run down the line as it is pulled. */}
      <span className="utc-ticket-scissors" aria-hidden="true">
        <motion.svg viewBox="0 0 24 24" style={{ x: cut }}>
          <circle cx="6" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <path d="M8.12 8.12 12 12M20 4 8.12 15.88M14.8 14.8 20 20" />
        </motion.svg>
      </span>

      <motion.div
        ref={strip}
        className="utc-ticket-strip"
        role="button"
        tabIndex={torn ? -1 : 0}
        aria-label={`Tear off the ticket to register for ${title}`}
        aria-disabled={torn || undefined}
        data-cursor="grab"
        style={{ x, y, rotate, opacity }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onKeyDown={onKeyDown}
      >
        <svg className="utc-ticket-barcode" viewBox={`0 0 82 ${BARCODE_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
          {bars.map((bar) => (
            <rect key={bar.y} x="0" y={bar.y} width="82" height={bar.height} />
          ))}
        </svg>
        <span aria-hidden="true">Admit one</span>
      </motion.div>
    </article>
  );
}
