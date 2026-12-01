"use client";

import { useEffect, useState } from "react";

type TocSection = { id: string; title: string };

// The story's table of contents. The section being read is highlighted, and
// marked "#" where the others keep "##".
export function StoryToc({ sections }: { sections: readonly TocSection[] }) {
  const [active, setActive] = useState(sections[0]?.id);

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
    <nav className="utc-readme-toc" aria-labelledby="utc-readme-toc-title">
      <p id="utc-readme-toc-title" className="utc-readme-toc-title">Table of contents</p>
      <ol>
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
