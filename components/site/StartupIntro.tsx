"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { UTC_MARK_PIECES, UTC_MARK_VIEWBOX, UtcMark } from "@/components/brand/UtcMark";
import { STARTUP_INTRO_FINISHED_EVENT } from "./motionEvents";

const HOLD_MS = 1450;
const PIECE_MARGIN = 3;
const DOCK_MS = 1100;
// This guard lasts only for the current document. A refresh creates a fresh
// module instance and plays the intro again; client navigation does not.
let introPlayed = false;

const subscribe = () => () => {};

export function StartupIntro() {
  // Start only after hydration, without a server/client markup mismatch.
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  return hydrated ? <StartupAnimation /> : null;
}

// Reuse the same vector mark as the header, so the last animation frame and
// the real navbar logo have exactly the same shape, size, and position.
function StartupAnimation() {
  const [complete, setComplete] = useState(() => introPlayed);
  const rootRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const finish = useCallback(() => setComplete(true), []);

  useEffect(() => {
    if (complete) return;

    const root = rootRef.current;
    const mark = markRef.current;
    const target = document.querySelector<SVGSVGElement>("[data-intro-target] svg");
    const shell = document.querySelector<HTMLElement>(".site-shell");
    if (!root || !mark || !target || !shell) return;

    // Skip only client-side remounts, never a full document refresh.
    introPlayed = true;

    root.dataset.playing = "";
    const wasInert = shell.inert;
    shell.inert = true;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations: Animation[] = [];

    const dismiss = finish;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismiss();
    };
    const onMotionChange = () => {
      if (motionPreference.matches) dismiss();
    };

    // Also release the page if an animation fails or the tab is backgrounded.
    const timeout = window.setTimeout(dismiss, 6000);
    const frame = requestAnimationFrame(() => {
      if (motionPreference.matches) {
        dismiss();
        return;
      }

      try {
        const from = mark.getBoundingClientRect();
        const to = target.getBoundingClientRect();
        if (!from.width || !to.width) {
          dismiss();
          return;
        }

        const x = to.left + to.width / 2 - (from.left + from.width / 2);
        const y = to.top + to.height / 2 - (from.top + from.height / 2);
        const scale = to.width / from.width;
        const destination = `translate(${x}px, ${y}px) scale(${scale})`;
        const docking = {
          delay: HOLD_MS,
          duration: DOCK_MS,
          easing: "cubic-bezier(0.76, 0, 0.24, 1)",
          fill: "forwards",
        } as const;
        // Transform and opacity only, so the browser's compositor runs the
        // move even while the page underneath is still busy starting up.
        // Animating `color` would pin the whole move to the main thread.
        const move = mark.animate(
          [{ transform: "translate(0, 0) scale(1)" }, { transform: destination }],
          docking,
        );
        animations.push(move);

        // The white mark turns navbar-coloured by fading in a tinted copy.
        const tint = root.querySelector<HTMLElement>(".startup-mark-tint");
        if (tint) {
          tint.style.color = getComputedStyle(target).color;
          animations.push(tint.animate([{ opacity: 0 }, { opacity: 1 }], docking));
        }

        const backdrop = root.querySelector<HTMLElement>(".startup-backdrop");
        if (backdrop) {
          animations.push(backdrop.animate(
            [{ opacity: 1 }, { opacity: 0 }],
            { delay: HOLD_MS, duration: DOCK_MS * 0.8, fill: "forwards" },
          ));
        }
        for (const detail of root.querySelectorAll<HTMLElement>("[data-intro-detail]")) {
          animations.push(detail.animate(
            [{ opacity: 1 }, { opacity: 0 }],
            { delay: HOLD_MS - 200, duration: 200, fill: "forwards" },
          ));
        }

        move.finished.then(dismiss).catch(() => {
          // Cancellation is expected when skipping or unmounting.
        });
      } catch {
        dismiss();
      }
    });

    window.addEventListener("keydown", onKeyDown);
    // A resized viewport changes the docking coordinates; reveal the real logo.
    window.addEventListener("resize", dismiss);
    motionPreference.addEventListener("change", onMotionChange);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timeout);
      animations.forEach((animation) => animation.cancel());
      delete root.dataset.playing;
      shell.inert = wasInert;
      window.dispatchEvent(new Event(STARTUP_INTRO_FINISHED_EVENT));
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", dismiss);
      motionPreference.removeEventListener("change", onMotionChange);
    };
  }, [complete, finish]);

  if (complete) return null;

  return (
    <div ref={rootRef} className="startup-intro">
      <div className="startup-backdrop" aria-hidden />
      {/* The fade-outs run on wrappers: an element with both its CSS
          entrance and a scripted fade can't be animated by the compositor. */}
      <div className="startup-frame-fade" data-intro-detail aria-hidden>
        <div className="startup-frame" />
      </div>

      <div className="startup-center">
        <div ref={markRef} className="startup-mark" aria-hidden>
          <IntroPieces />
          <div className="startup-mark-tint" style={{ position: "absolute", inset: 0, opacity: 0 }}>
            <UtcMark className="startup-mark-svg" />
          </div>
        </div>
        <div data-intro-detail>
          <p className="startup-wordmark">UOWD TECH CLUB</p>
        </div>
      </div>
    </div>
  );
}

// The mark's pieces as separate boxes laid over the mark's own area, each in
// its own SVG. Each piece rises into view through a window that sweeps up
// over it. Both moves are transforms on HTML elements, which the compositor
// can run while the page underneath is still hydrating; animating the SVG
// shapes themselves (or a clip-path) would stall with the main thread.
function IntroPieces() {
  const view = UTC_MARK_VIEWBOX;
  const percent = (value: number, total: number) => `${(value / total) * 100}%`;
  return (
    // Layout lives inline, not in globals.css: if a stale or late stylesheet
    // leaves these unstyled, each SVG would fall back to 300×150 and the mark
    // would spill over the frame's corners.
    <div className="startup-mark-pieces" style={{ position: "relative", aspectRatio: `${view.width} / ${view.height}` }}>
      {UTC_MARK_PIECES.map((piece, index) => {
        // A small margin keeps each window from shaving the shape's
        // anti-aliased edges, which sit exactly on its bounding box.
        const [x, y, width, height] = [
          piece.box[0] - PIECE_MARGIN,
          piece.box[1] - PIECE_MARGIN,
          piece.box[2] + PIECE_MARGIN * 2,
          piece.box[3] + PIECE_MARGIN * 2,
        ];
        const style = {
          position: "absolute",
          overflow: "hidden",
          left: percent(x - view.x, view.width),
          top: percent(y - view.y, view.height),
          width: percent(width, view.width),
          height: percent(height, view.height),
          "--piece-delay": `${index * 90}ms`,
        } as CSSProperties;
        return (
          <span className="startup-piece" style={style} key={piece.points}>
            <span className="startup-piece-inner" style={{ display: "block", width: "100%", height: "100%" }}>
              <svg viewBox={`${x} ${y} ${width} ${height}`} width="100%" height="100%" fill="currentColor">
                <polygon points={piece.points} />
              </svg>
            </span>
          </span>
        );
      })}
    </div>
  );
}
