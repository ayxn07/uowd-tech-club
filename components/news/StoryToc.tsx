"use client";

import { useEffect, useState } from "react";

type TocSection = { id: string; title: string };

// The story's table of contents. The section being read is highlighted, and
// marked "#" where the others keep "##". It closes to a narrow rail, giving
// the story the full width.
export function StoryToc({ sections }: { sections: readonly TocSection[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const [open, setOpen] = useState(true);
  const label = open ? "Close table of contents" : "Open table of contents";

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // The last section whose heading has crossed the upper third of the screen.
      const line = window.innerHeight * 0.35;
      let current = sections[0]?.id;
      for (const { id } of sections) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) current = id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sections]);

  return (
    <nav
      className="utc-readme-toc"
      aria-labelledby="utc-readme-toc-title"
      data-closed={open ? undefined : ""}
    >
      <div className="utc-readme-toc-head">
        <p id="utc-readme-toc-title" className="utc-readme-toc-title">Table of contents</p>
        <button
          type="button"
          className="utc-readme-toc-toggle"
          aria-expanded={open}
          aria-controls="utc-readme-toc-list"
          aria-label={label}
          title={label}
          onClick={() => setOpen((value) => !value)}
        >
          {/* A side panel, with a chevron pointing the way it will move. */}
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3.75 4.75h16.5v14.5H3.75zM9.25 4.75v14.5" />
            <path d={open ? "m16.5 9-3 3 3 3" : "m13.5 9 3 3-3 3"} />
          </svg>
        </button>
      </div>
      <ol id="utc-readme-toc-list" hidden={!open}>
        {sections.map(({ id, title }) => {
          const current = id === active;
          return (
            <li key={id}>
              <a href={`#${id}`} aria-current={current ? "location" : undefined}>
                <span aria-hidden="true">{current ? "#" : "##"}</span> {title}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
