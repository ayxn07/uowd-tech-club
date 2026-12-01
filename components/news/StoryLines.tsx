"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Line = { n: number; top: number; height: number };

const pad = (n: number) => String(n).padStart(2, "0");

// The story as a file in an editor: a gutter numbers every rendered line of the
// text beside it. Each element marked data-ln counts as many lines as it wraps
// to (data-ln="1" counts once, like the photo), and a blank line is left
// between data-ln-group groups, as between paragraphs of a Markdown file.
export function StoryLines({ children }: { children: ReactNode }) {
  const content = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<Line[]>([]);

  useEffect(() => {
    const root = content.current;
    if (!root) return;

    const measure = () => {
      const origin = root.getBoundingClientRect().top;
      const next: Line[] = [];
      let n = 1;
      let group: string | undefined;

      root.querySelectorAll<HTMLElement>("[data-ln]").forEach((node, index) => {
        if (index > 0 && node.dataset.lnGroup !== group) n += 1;
        group = node.dataset.lnGroup;

        const box = node.getBoundingClientRect();
        const height = parseFloat(getComputedStyle(node).lineHeight) || box.height;
        const count = node.dataset.ln === "1" ? 1 : Math.max(1, Math.round(box.height / height));
        for (let i = 0; i < count; i += 1) {
          next.push({ n: n++, top: box.top - origin + i * height, height });
        }
      });

      setLines(next);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="utc-readme-doc">
      <div className="utc-readme-gutter" aria-hidden="true">
        {lines.map((line) => (
          <span key={line.n} style={{ top: line.top, height: line.height }}>
            {pad(line.n)}
          </span>
        ))}
      </div>
      <div className="utc-readme-content" ref={content}>
        {children}
      </div>
    </div>
  );
}
