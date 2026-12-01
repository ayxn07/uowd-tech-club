"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ThemedImage } from "@/components/site/ThemedImage";
import { SkeletonImage } from "./SkeletonImage";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { formatGalleryDate, type GalleryPhoto } from "./galleryContent";

export type LightboxSet = {
  photos: readonly GalleryPhoto[];
  start: number;
  /** The folder the photos sit in, like `~/gallery/odoo-series/`. */
  path: string;
  /** A folder's name. Loose photos show their own event instead. */
  title?: string;
};

type GalleryLightboxProps = {
  set: LightboxSet | null;
  onClose: () => void;
  /** After the window has gone, to hand focus back to the tile. */
  onClosed: () => void;
};

const EASE = [0.22, 1, 0.36, 1] as const;

// The new photo slides in over the old one from the side it's coming from,
// fading up, while the old one drifts the other way and fades once covered.
// `dir` is 1 for next, -1 for prev.
type Slide = { dir: number; still: boolean };
const SLIDE_S = 0.6;
const slide = {
  enter: ({ dir }: Slide) => ({ x: `${dir * 7}%`, opacity: 0, zIndex: 1 }),
  center: ({ still }: Slide) => ({
    x: "0%",
    opacity: 1,
    zIndex: 1,
    transition: { duration: still ? 0 : SLIDE_S, ease: EASE },
  }),
  exit: ({ dir, still }: Slide) => ({
    x: `${dir * -4}%`,
    opacity: 0,
    zIndex: 0,
    transition: still
      ? { duration: 0 }
      : { x: { duration: SLIDE_S, ease: EASE }, opacity: { delay: SLIDE_S * 0.5, duration: SLIDE_S * 0.5 } },
  }),
};
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A photo or a folder of photos, opened in a terminal-style window over the
 * blurred page: the photo with PREV / NEXT and a tick per file, and beside it
 * the details and the folder's file list. Arrow keys step through, Escape or
 * a click outside the window closes it.
 */
// Mounted only once a tile has been opened, so `document` is always there.
export function GalleryLightbox({ set, onClose, onClosed }: GalleryLightboxProps) {
  return createPortal(
    <AnimatePresence onExitComplete={onClosed}>
      {set && <LightboxWindow key={set.path + set.start} set={set} onClose={onClose} />}
    </AnimatePresence>,
    document.body,
  );
}

function LightboxWindow({ set, onClose }: { set: LightboxSet; onClose: () => void }) {
  const reduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  // The photo showing, and which way the last step went.
  const [[index, dir], setView] = useState<[number, number]>([set.start, 0]);
  const { photos } = set;
  const photo = photos[index];
  const total = photos.length;

  const step = (by: number) => setView(([current]) => [(current + by + total) % total, Math.sign(by)]);
  const show = (i: number) => setView(([current]) => [i, Math.sign(i - current)]);

  // Hold the page still while the window is open.
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      root.style.overflow = previous;
    };
  }, []);

  // Keep the current file in view in the list.
  useEffect(() => {
    listRef.current
      ?.querySelector('[aria-current="true"]')
      ?.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
  }, [index, reduceMotion]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "Tab") {
      // Keep focus inside the window.
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>("button");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const fade = { duration: reduceMotion ? 0 : 0.35, ease: "easeOut" as const };
  const rise = { duration: reduceMotion ? 0 : 0.5, ease: EASE };
  const title = set.title ?? photo.event;
  const portrait = photo.width < photo.height;

  return (
    <div
      ref={dialogRef}
      className="utc-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      <motion.div
        className="utc-lightbox-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={fade}
        onClick={onClose}
      />

      <motion.div
        className="utc-lightbox-window"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={rise}
      >
        <div className="utc-lightbox-bar">
          <p className="utc-lightbox-path" aria-live="polite">
            <span aria-hidden="true">&gt;_</span> open {set.path}
            {photo.file}
          </p>
          <button type="button" className="utc-lightbox-close" aria-label="Close" onClick={onClose}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" />
            </svg>
          </button>
        </div>

        <div className="utc-lightbox-main">
          <div className="utc-lightbox-photo" data-portrait={portrait || undefined}>
            <AnimatePresence initial={false} custom={{ dir, still: !!reduceMotion }}>
              <motion.div
                key={photo.file}
                className="utc-lightbox-slide"
                custom={{ dir, still: !!reduceMotion }}
                variants={slide}
                initial="enter"
                animate="center"
                exit="exit"
              >
                <SkeletonImage
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 900px) 92vw, 58vw"
                  style={{ objectPosition: portrait ? undefined : photo.position }}
                />
              </motion.div>
            </AnimatePresence>
            {/* Load the photos either side, so a step never slides in a blank. */}
            {[-1, 1].map((by) => {
              const near = photos[(index + by + total) % total];
              return near === photo ? null : (
                <ThemedImage
                  key={`near-${by}-${near.file}`}
                  className="utc-lightbox-preload"
                  src={near.src}
                  alt=""
                  aria-hidden="true"
                  fill
                  loading="eager"
                  sizes="(max-width: 900px) 92vw, 58vw"
                />
              );
            })}
          </div>

          <div className="utc-lightbox-controls">
            <button type="button" className="utc-lightbox-step utc-lightbox-prev" onClick={() => step(-1)}>
              <span aria-hidden="true">&lt;-</span> Prev
            </button>
            <ol className="utc-lightbox-ticks" aria-hidden="true">
              {photos.map((file, i) => (
                <li key={file.file} data-on={i <= index || undefined} />
              ))}
            </ol>
            <button type="button" className="utc-lightbox-step utc-lightbox-next" onClick={() => step(1)}>
              Next <span aria-hidden="true">-&gt;</span>
            </button>
          </div>
        </div>

        <aside className="utc-lightbox-side">
          <h2 className="utc-lightbox-title">{title}</h2>
          <dl className="utc-lightbox-details">
            <dt>Date</dt>
            <dd>{formatGalleryDate(photo.date, photo.endDate)}</dd>
            <dt>File</dt>
            <dd>
              {pad(index + 1)} / {pad(total)}
            </dd>
          </dl>

          <ol ref={listRef} className="utc-lightbox-files" aria-label="Files">
            {photos.map((file, i) => (
              <li key={file.file}>
                <button type="button" aria-current={i === index} onClick={() => show(i)}>
                  <span className="utc-lightbox-thumb">
                    <SkeletonImage src={file.src} alt="" fill sizes="96px" style={{ objectPosition: file.position }} />
                  </span>
                  {file.file}
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </motion.div>
    </div>
  );
}
