"use client";

import { AnimatePresence, motion, type Transition } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

export type ExpandItem = {
  src: string;
  alt: string;
  /** Small label on the open panel, e.g. "01" or a date. */
  code: string;
  /** Heading on the open panel. */
  title?: string;
  /** Short line under the heading. */
  meta?: string;
  /** Text for the open panel's call to action, shown when `onSelect` is set. */
  action?: string;
};


// The brand corner (globals.css .chamfer): 45-degree cuts off the top-right and
// bottom-left corners. Its size is set inline (that rule is unlayered, so it
// outranks Tailwind utilities) and shrinks with the slim phone panels.
const CORNERS = "chamfer";

// A soft spring rather than a fixed-length ease, so moving quickly across the
// panels redirects the motion instead of restarting it.
const SPRING: Transition = { type: "spring", stiffness: 210, damping: 30, mass: 0.9 };

/** Measures the row so the open panel and the slivers always fit its width. */
function useRowWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

const HoverExpand_001 = ({
  images,
  className,
  defaultActive = 0,
  align = "center",
  play = true,
  onSelect,
}: {
  images: ExpandItem[];
  className?: string;
  /** Panel open to begin with. */
  defaultActive?: number;
  /** Where the row sits when it is narrower than its container. */
  align?: "start" | "center";
  /** Hold the entrance until this turns true, e.g. after a page intro. */
  play?: boolean;
  /** Clicking, or pressing Enter on, the open panel. */
  onSelect?: (index: number) => void;
}) => {
  const [activeImage, setActiveImage] = useState<number>(defaultActive);
  const [rowRef, rowWidth] = useRowWidth();

  const gap = 8;
  const compact = rowWidth > 0 && rowWidth < 640;
  const collapsed = compact ? 40 : 112;
  const open = rowWidth
    ? Math.max(160, Math.min(440, rowWidth - (images.length - 1) * (collapsed + gap)))
    : 440;
  const height = Math.round(open * 1.2);
  const cut = { "--cut": compact ? "0.75rem" : "1.5rem" } as React.CSSProperties;
  // A narrow open panel has room for its label and action, not a summary.
  const roomy = open >= 300;

  const choose = (index: number) => {
    if (index === activeImage) onSelect?.(index);
    else setActiveImage(index);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={play ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
      className={cn("relative w-full", className)}
    >
      <div ref={rowRef} className={cn("flex w-full items-center", align === "start" ? "justify-start" : "justify-center")} style={{ gap }}>
        {images.map((image, index) => {
          const active = activeImage === index;
          return (
            <motion.div
              key={image.src}
              role="button"
              tabIndex={0}
              aria-label={image.title ?? image.alt}
              aria-expanded={active}
              className={cn("group relative shrink-0 cursor-pointer overflow-hidden bg-[#0a2a8a] outline-none", CORNERS)}
              style={cut}
              initial={false}
              animate={{ width: active ? open : collapsed, height }}
              transition={SPRING}
              onClick={() => choose(index)}
              onHoverStart={() => setActiveImage(index)}
              onFocus={() => setActiveImage(index)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  choose(index);
                }
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.src}
                alt={image.alt}
                draggable={false}
                className="absolute inset-0 size-full object-cover object-top"
              />

              {/* Closed panels sit back in the brand cobalt. */}
              <motion.div
                aria-hidden
                className="absolute inset-0 bg-[#1042d6] mix-blend-multiply"
                initial={false}
                animate={{ opacity: active ? 0 : 0.55 }}
                transition={{ duration: 0.35 }}
              />
              <motion.span
                aria-hidden
                className="absolute top-4 left-1/2 -translate-x-1/2 font-mono text-[11px] tracking-[0.14em] text-white"
                initial={false}
                animate={{ opacity: active ? 0 : 0.9 }}
                transition={{ duration: 0.2 }}
              >
                {String(index + 1).padStart(2, "0")}
              </motion.span>

              <AnimatePresence>
                {active && (
                  <motion.div
                    key="shade"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0 bg-linear-to-t from-black/70 via-black/10 via-40% to-transparent"
                  />
                )}
              </AnimatePresence>
              <AnimatePresence>
                {active && (
                  <motion.div
                    key="copy"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0, transition: { delay: 0.12, duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}
                    exit={{ opacity: 0, y: 6, transition: { duration: 0.15 } }}
                    className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-2 p-5 text-white"
                    style={{ width: open }}
                  >
                    <p className="font-mono text-xs tracking-[0.14em] text-white/75 uppercase">{image.code}</p>
                    {image.title && (
                      <p className="font-display text-3xl leading-none font-bold tracking-tight uppercase">{image.title}</p>
                    )}
                    {image.meta && roomy && <p className="max-w-[28ch] text-sm leading-snug text-white/85">{image.meta}</p>}
                    {onSelect && (
                      <span className="mt-1 font-mono text-xs tracking-[0.14em] uppercase underline decoration-white/50 underline-offset-4 transition-colors group-hover:decoration-white">
                        {image.action ?? "Open"} <span aria-hidden>→</span>
                      </span>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Keyboard focus ring, cut to the same corners so it isn't clipped. */}
              <span aria-hidden style={cut} className={cn("pointer-events-none absolute inset-0 border-2 border-white opacity-0 transition-opacity group-focus-visible:opacity-100", CORNERS)} />
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

/** The component's original demo row, kept for reference; the app uses HoverExpand_001. */
const Skiper52 = () => {
  const images: ExpandItem[] = [
    { src: "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=800&q=80", alt: "Mountain landscape", code: "# 23" },
    { src: "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?w=800&q=80", alt: "Lake and mountains", code: "# 23" },
    { src: "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&q=80", alt: "Night sky over snow", code: "# 23" },
    { src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80", alt: "Misty hills", code: "# 23" },
  ];

  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden bg-[#1042d6] px-5">
      <HoverExpand_001 images={images} className="max-w-6xl" defaultActive={1} />
    </div>
  );
};

export { HoverExpand_001, Skiper52 };
