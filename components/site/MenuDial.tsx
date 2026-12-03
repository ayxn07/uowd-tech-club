"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Fragment,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import { NAVIGATION_REPLAY_EVENT } from "./motionEvents";
import { LINKS } from "./NavLinks";

// Degrees between neighbouring pages on the dial.
const STEP = 18;
// How far a label leans towards the hub, as a share of its angle on the dial.
const LEAN = 0.4;
// Pages more than this many steps from the selected one are hidden (about
// 70 degrees either side, so the labels stay clear of the screen's edges).
const VISIBLE_STEPS = 3.9;
// Ticks on the rim: four to a step, round the whole dial.
const TICK_COUNT = Math.floor(360 / (STEP / 4));
// Time constant of the dial's ease towards its target, in ms.
const EASE_MS = 90;
// Drag distance before a press counts as turning the dial rather than a tap.
const DRAG_THRESHOLD = 6;
// Clearance under the navbar and above the bottom edge.
const TOP_CLEARANCE = 88;
const BOTTOM_CLEARANCE = 24;

const LAST = LINKS.length - 1;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const pad = (index: number) => String(index + 1).padStart(2, "0");

function subscribeViewport(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}
const viewportSnapshot = () => `${window.innerWidth}x${window.innerHeight}`;
const serverViewport = () => "";

// The dial hangs off the right edge, half on screen, centred in the space
// under the navbar. Its size follows the width (so the labels to its left
// keep room) and the height (so it never runs off the top or bottom).
function dialGeometry(viewport: string) {
  const [width, height] = viewport.split("x").map(Number);
  const room = height - TOP_CLEARANCE - BOTTOM_CLEARANCE;
  const radius = Math.max(110, Math.min(width * 0.46, room / 2 - 8, 300));
  return {
    width,
    radius,
    cx: width - radius * 0.06,
    cy: TOP_CLEARANCE + room / 2,
    labelRadius: radius + 22,
  };
}

// A point on the dial: `angle` in degrees, 180 being due left of the hub.
function polar(radius: number, angle: number) {
  const rad = (angle * Math.PI) / 180;
  return { x: radius * Math.cos(rad), y: radius * Math.sin(rad) };
}

// A closed outline round a circle of `radius` with `teeth` flat-topped teeth
// of `height`: each step runs along the base, slants up, across the top and
// slants back down.
function cogPath(radius: number, height: number, teeth: number) {
  const period = 360 / teeth;
  const points: string[] = [];
  for (let tooth = 0; tooth < teeth; tooth++) {
    const start = tooth * period;
    for (const [share, r] of [
      [0, radius],
      [0.4, radius],
      [0.52, radius + height],
      [0.78, radius + height],
      [0.9, radius],
    ] as const) {
      const { x, y } = polar(r, start + share * period);
      points.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
    }
  }
  return `M ${points.join(" L ")} Z`;
}

// The site's 45-degree cut corners, on a square of side `size` centred on 0,0.
function octagon(size: number) {
  const h = size / 2;
  const c = size * 0.3;
  return `${-h + c},${-h} ${h - c},${-h} ${h},${-h + c} ${h},${h - c} ${h - c},${h} ${-h + c},${h} ${-h},${h - c} ${-h},${-h + c}`;
}

// The selected page's large name. Its lines are set right, and a wrapped
// name's box is wider than its longest line, so the rule under it is moved
// in to where that line starts: the leftmost start of any of its words.
function DialName({ label }: { label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const name = ref.current;
    if (!name) return;
    const measure = () => {
      const words = Array.from(name.querySelectorAll<HTMLElement>(".menu-dial__word"));
      const left = Math.min(...words.map((word) => word.offsetLeft));
      name.style.setProperty("--rule-x", `${Number.isFinite(left) ? left : 0}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(name);
    document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, []);
  return (
    <span ref={ref} className="menu-dial__name">
      <span>
        {label.split(" ").map((word, index) => (
          <Fragment key={index}>
            {index > 0 && " "}
            <span className="menu-dial__word">{word}</span>
          </Fragment>
        ))}
      </span>
    </span>
  );
}

// The menu as a dial: the pages sit round the rim, the one turned to the left
// is selected and shown large, and dragging, scrolling or the arrow keys turn
// it. Tapping a page turns it to the left and then opens it.
export function MenuDial({
  activeIndex,
  openedAt,
  onNavigate,
}: {
  activeIndex: number;
  // Changes every time the menu opens, so the dial replays its turn-in.
  openedAt: number;
  onNavigate: () => void;
}) {
  const router = useRouter();
  const viewport = useSyncExternalStore(subscribeViewport, viewportSnapshot, serverViewport);
  const [position, setPosition] = useState(activeIndex);
  const positionRef = useRef(activeIndex);
  const targetRef = useRef(activeIndex);
  const frameRef = useRef(0);
  const lastFrameRef = useRef(0);
  const pendingHrefRef = useRef<string | null>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const dragRef = useRef<{
    id: number;
    startY: number;
    startPosition: number;
    lastY: number;
    lastTime: number;
    velocity: number;
    turning: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const wheelRef = useRef(0);

  const go = useCallback(
    (href: string) => {
      pendingHrefRef.current = null;
      window.dispatchEvent(new CustomEvent(NAVIGATION_REPLAY_EVENT, { detail: { href } }));
      router.push(href);
      onNavigate();
    },
    [router, onNavigate],
  );

  // The ease loop reads the latest `go` through a ref, so it never restarts.
  const goRef = useRef(go);
  useEffect(() => {
    goRef.current = go;
  }, [go]);

  const turnTo = useCallback((target: number) => {
    targetRef.current = clamp(target, 0, LAST);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      positionRef.current = targetRef.current;
    }
    if (frameRef.current) return;

    frameRef.current = requestAnimationFrame(function step(now: number) {
      const elapsed = lastFrameRef.current ? now - lastFrameRef.current : 16;
      lastFrameRef.current = now;
      const goal = targetRef.current;
      let next = positionRef.current + (goal - positionRef.current) * (1 - Math.exp(-elapsed / EASE_MS));
      if (Math.abs(goal - next) < 0.002) next = goal;
      positionRef.current = next;
      setPosition(next);

      // A tapped page opens once the dial has all but reached it.
      const href = pendingHrefRef.current;
      if (href && Math.abs(goal - next) < 0.08) goRef.current(href);

      if (next === goal) {
        frameRef.current = 0;
        lastFrameRef.current = 0;
      } else {
        frameRef.current = requestAnimationFrame(step);
      }
    });
  }, []);

  // Each time the menu opens, the dial turns in to the current page.
  useEffect(() => {
    if (!openedAt) return;
    pendingHrefRef.current = null;
    positionRef.current = clamp(activeIndex + 1.6, -0.4, LAST + 0.4);
    turnTo(activeIndex);
  }, [openedAt, activeIndex, turnTo]);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  if (!viewport) return null;
  const { width, radius, cx, cy, labelRadius } = dialGeometry(viewport);
  const selected = clamp(Math.round(position), 0, LAST);
  const rotation = position * STEP;
  // Rim, page nodes, cog and hub, with clear space between each. The cog is
  // sized so the page nodes sit midway between it and the rim: the gap from a
  // node out to the tips of the long ticks matches the gap in to the tips of
  // the cog's teeth. The hub keeps its proportion to the cog.
  const nodeRadius = radius * 0.68;
  const nodeHalf = 7.5;
  const toothHeight = 7;
  const gap = radius - 18 - (nodeRadius + nodeHalf);
  const cogRadius = nodeRadius - nodeHalf - gap - toothHeight;
  const hubSize = cogRadius * (0.3 / 0.34);
  const size = radius * 2 + 16;

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = {
      id: event.pointerId,
      startY: event.clientY,
      startPosition: positionRef.current,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
      turning: false,
    };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    const distance = event.clientY - drag.startY;
    if (!drag.turning) {
      if (Math.abs(distance) < DRAG_THRESHOLD) return;
      drag.turning = true;
      pendingHrefRef.current = null;
      // Captured only once it is a drag, so a tap still clicks the label.
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    // One step per label-arc length dragged; dragging down brings the pages
    // above into the selected spot. Past either end it pulls with resistance.
    const stepLength = (labelRadius * STEP * Math.PI) / 180;
    let next = drag.startPosition - distance / stepLength;
    if (next < 0) next = -Math.min(0.5, -next * 0.35);
    if (next > LAST) next = LAST + Math.min(0.5, (next - LAST) * 0.35);

    const elapsed = Math.max(1, event.timeStamp - drag.lastTime);
    drag.velocity = (-(event.clientY - drag.lastY) / stepLength / elapsed) * 1000;
    drag.lastY = event.clientY;
    drag.lastTime = event.timeStamp;

    cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    lastFrameRef.current = 0;
    positionRef.current = next;
    targetRef.current = next;
    setPosition(next);
  }

  function onPointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;
    if (!drag.turning) return;
    suppressClickRef.current = true;
    setTimeout(() => {
      suppressClickRef.current = false;
    }, 0);
    // A flick carries on a little before it settles on a page.
    turnTo(Math.round(positionRef.current + clamp(drag.velocity * 0.12, -2, 2)));
  }

  function onWheel(event: ReactWheelEvent<HTMLDivElement>) {
    wheelRef.current += event.deltaY;
    if (Math.abs(wheelRef.current) < 40) return;
    const direction = Math.sign(wheelRef.current);
    wheelRef.current = 0;
    pendingHrefRef.current = null;
    turnTo(Math.round(targetRef.current) + direction);
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const direction = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (!direction) return;
    event.preventDefault();
    linkRefs.current[clamp(Math.round(targetRef.current) + direction, 0, LAST)]?.focus();
  }

  function onLinkClick(event: ReactMouseEvent<HTMLAnchorElement>, index: number, href: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (suppressClickRef.current) return;
    if (index === selected && Math.abs(positionRef.current - index) < 0.3) {
      go(href);
    } else {
      pendingHrefRef.current = href;
      turnTo(index);
    }
  }

  return (
    <div
      className="menu-dial"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onWheel={onWheel}
      onKeyDown={onKeyDown}
    >
      <svg
        className="menu-dial__face"
        width={size}
        height={size}
        viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`}
        style={{ left: cx - size / 2, top: cy - size / 2 }}
        aria-hidden
      >
        <circle className="menu-dial__disc" r={radius} />

        {/* Turns with the dial: ticks and page nodes. */}
        <g transform={`rotate(${rotation})`}>
          {/* Four ticks to a step, the long ones lined up with the pages. */}
          {Array.from({ length: TICK_COUNT + 1 }, (_, index) => {
            const step = index - TICK_COUNT / 2;
            const angle = 180 - (step * STEP) / 4;
            const major = step % 4 === 0;
            const from = polar(radius - 6, angle);
            const to = polar(radius - (major ? 18 : 11), angle);
            return (
              <line
                key={step}
                className={major ? "menu-dial__tick menu-dial__tick--major" : "menu-dial__tick"}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
              />
            );
          })}
          {LINKS.map(({ href }, index) => {
            const { x, y } = polar(nodeRadius, 180 - index * STEP);
            return (
              <g
                key={href}
                className="menu-dial__node"
                data-selected={index === selected ? "" : undefined}
                transform={`translate(${x} ${y}) rotate(${-rotation})`}
              >
                <polygon points={octagon(nodeHalf * 2)} />
                <rect x={-2} y={-2} width={4} height={4} />
              </g>
            );
          })}
        </g>

        {/* Counter-turning cog: one thin outline round the hub with
            flat-topped teeth and slanted sides. */}
        <path
          className="menu-dial__cog"
          transform={`rotate(${-rotation * 0.6})`}
          d={cogPath(cogRadius, toothHeight, 24)}
        />
        <circle className="menu-dial__ring" r={cogRadius - 9} />

        {/* Fixed: the bracket and ring that mark the selected spot. */}
        <path
          className="menu-dial__bracket"
          d={(() => {
            const r = radius - 26;
            const a = polar(r, 180 - 7);
            const b = polar(r, 180 + 7);
            return `M ${a.x} ${a.y} A ${r} ${r} 0 0 1 ${b.x} ${b.y}`;
          })()}
        />
        <polygon
          className="menu-dial__marker"
          points={octagon(27)}
          transform={`translate(${-nodeRadius} 0)`}
        />


        <polygon className="menu-dial__hub" points={octagon(hubSize)} />
      </svg>


      <nav aria-label="Main">
        <ul>
          {LINKS.map(({ href, label }, index) => {
            const offset = index - position;
            const angle = 180 - offset * STEP;
            const { x, y } = polar(labelRadius, angle);
            const distance = Math.abs(offset);
            const isSelected = index === selected;
            const current = index === activeIndex;
            const fade = isSelected ? 1 : clamp(0.75 * (1 - (distance - 1) / (VISIBLE_STEPS - 1)), 0, 0.75);
            const style = {
              "--i": index,
              // The room left of the label's anchor, so long names wrap
              // instead of running off the screen.
              "--room": `${Math.max(96, cx + x - 16)}px`,
              right: width - (cx + x),
              top: cy + y,
              opacity: fade,
              transform: `translateY(-50%) rotate(${-offset * STEP * LEAN}deg)`,
              visibility: distance > VISIBLE_STEPS + 0.5 ? "hidden" : undefined,
            } as CSSProperties;
            return (
              <li key={href}>
                <Link
                  ref={(element) => {
                    linkRefs.current[index] = element;
                  }}
                  href={href}
                  className="menu-dial__item"
                  style={style}
                  aria-current={current ? "page" : undefined}
                  data-selected={isSelected ? "" : undefined}
                  onClick={(event) => onLinkClick(event, index, href)}
                  onFocus={() => {
                    pendingHrefRef.current = null;
                    turnTo(index);
                  }}
                >
                  <span className="menu-dial__small">{label}</span>
                  <span className="menu-dial__big">
                    <span className="menu-dial__kicker">
                      {pad(index)} · {current ? "Current" : "Go to"}
                    </span>
                    <DialName label={label} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
