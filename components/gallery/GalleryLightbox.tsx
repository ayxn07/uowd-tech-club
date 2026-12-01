"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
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
  const [index, setIndex] = useState(set.start);
  const { photos } = set;
  const photo = photos[index];
  const total = photos.length;

  const step = (by: number) => setIndex((current) => (current + by + total) % total);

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
            <Image
              key={photo.src + photo.file}
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 900px) 92vw, 58vw"
              style={{ objectPosition: portrait ? undefined : photo.position }}
            />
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
            {photo.place && (
              <>
                <dt>Place</dt>
                <dd>{photo.place}</dd>
              </>
            )}
            <dt>Shot by</dt>
            <dd>{photo.credit}</dd>
            <dt>File</dt>
            <dd>
              {pad(index + 1)} / {pad(total)}
            </dd>
          </dl>

          <ol ref={listRef} className="utc-lightbox-files" aria-label="Files">
            {photos.map((file, i) => (
              <li key={file.file}>
                <button type="button" aria-current={i === index} onClick={() => setIndex(i)}>
                  <span className="utc-lightbox-thumb">
                    <Image src={file.src} alt="" fill sizes="96px" style={{ objectPosition: file.position }} />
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
