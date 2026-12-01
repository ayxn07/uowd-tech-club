"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { HISTORY_CHAPTERS } from "./historyChapters";
import { initHistoryCardStack } from "./initHistoryCardStack";
import { matchHistoryLogoHeight } from "./matchHistoryLogoHeight";

export function HistoryCardStack() {
  const deckRef = useRef<HTMLOListElement>(null);

  useLayoutEffect(() => {
    const deck = deckRef.current;
    if (!deck) return;
    const releaseLogos = matchHistoryLogoHeight(deck);
    const releaseStack = initHistoryCardStack(deck);
    return () => {
      releaseStack();
      releaseLogos();
    };
  }, []);

  return (
    <div className="utc-history-stack">
      <div className="utc-history-stack-heading">
        <p>&gt;_ Our story / 2022–PRESENT</p>
      </div>

      <ol ref={deckRef} className="utc-history-deck" aria-label="Club history by academic year">
        {HISTORY_CHAPTERS.map((chapter, index) => (
          <li
            key={chapter.id}
            className="utc-history-card"
            data-logo-side={index % 2 === 0 ? "left" : "right"}
            data-pending={!chapter.title || undefined}
            aria-labelledby={`utc-chapter-${chapter.id}`}
            style={{ zIndex: HISTORY_CHAPTERS.length - index }}
          >
            <div className="utc-history-card-top">
              <p className="utc-history-year" id={`utc-chapter-year-${chapter.id}`}>{chapter.year}</p>
              <span className="utc-history-card-index">{String(index + 1).padStart(2, "0")} / {String(HISTORY_CHAPTERS.length).padStart(2, "0")}</span>
            </div>

            <div className="utc-history-card-body">
              <figure className="utc-history-logo">
                <div className="utc-history-logo-frame">
                  {/* A logo with a dark-theme copy renders both; CSS shows one. */}
                  {[
                    { src: chapter.logo.src, theme: "darkSrc" in chapter.logo ? "theme-light-only" : "" },
                    ...("darkSrc" in chapter.logo ? [{ src: chapter.logo.darkSrc, theme: "theme-dark-only" }] : []),
                  ].map(({ src, theme }) => (
                    <Image
                      key={src}
                      className={["cutCorners" in chapter.logo ? "utc-history-logo-cut" : "", theme].filter(Boolean).join(" ") || undefined}
                      style={{
                        "--history-logo-ratio": chapter.logo.width / chapter.logo.height,
                        ...("scale" in chapter.logo && { "--history-logo-scale": chapter.logo.scale }),
                      } as CSSProperties}
                      src={src}
                      alt={`UOWD Tech Club logo used in ${chapter.year}`}
                      width={chapter.logo.width}
                      height={chapter.logo.height}
                      sizes="(max-width: 760px) 160px, 304px"
                    />
                  ))}
                </div>
              </figure>

              <div className="utc-history-card-copy">
                {chapter.title && <h2 id={`utc-chapter-${chapter.id}`}>{chapter.title}</h2>}
                {chapter.summary && <p>{chapter.summary}</p>}
                {chapter.highlights.length > 0 && <ul>
                  {chapter.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>}
              </div>
            </div>

            {(chapter.membership || chapter.milestone) ? <div className="utc-history-card-bottom">
              <p><strong>{chapter.membership}</strong><span>{chapter.membershipNote}</span></p>
              <p className="utc-history-milestone">{chapter.milestone}</p>
            </div> : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
