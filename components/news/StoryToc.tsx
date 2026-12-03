"use client";

import { useEffect, useState } from "react";

type TocSection = { id: string; title: string };

// The story's numbered table of contents, with the section being read
// highlighted. It closes to a narrow rail of just the numbers, still links to
// each section, giving the story the full width.
export function StoryToc({ sections }: { sections: readonly TocSection[] }) {
  const [active, setActive] = useState(sections[0]?.id);
  const [open, setOpen] = useState(true);
  const label = open ? "Close table of contents" : "Open table of contents";

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      // The last section whose heading has reached the top of the screen. A
      // clicked link scrolls its section to 2rem from the top, and the page
      // below the story leaves room for even the last section to get there.
      const line = 96;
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
          {/* A side panel, with a chevron pointing the way it will move; it
              turns round when the contents close (NewsStory.css). */}
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3.75 4.75h16.5v14.5H3.75zM9.25 4.75v14.5" />
            <path className="utc-readme-toc-chevron" d="m16.5 9-3 3 3 3" />
          </svg>
        </button>
      </div>
      <ol id="utc-readme-toc-list">
        {sections.map(({ id, title }, index) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === active ? "location" : undefined}
              title={open ? undefined : title}
            >
              <span className="utc-readme-toc-number">
                {index + 1}
                <span className="utc-readme-toc-dot">.</span>
              </span>
              <span className="utc-readme-toc-label">{title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
