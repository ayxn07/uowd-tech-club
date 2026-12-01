"use client";

import { motion, useReducedMotion, useSpring } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { BARCODE_HEIGHT, barcodeBars } from "./eventBarcode";

// The tear is the one from React Bits' TearTicket (reactbits.dev), on this
// ticket's own pieces: the strip turns about one end of the cut line as it is
// pulled, held back by the paper bridges along the perforation. The bridges
// stretch into fibres and snap one by one, the far ones first; once the last
// gives, the strip hangs from the pointer, and let go, it drops under gravity
// and fades. A second after it is gone, the page goes to the registration form.

const REDIRECT_MS = 1000;
// Paper bridges along the cut line.
const BRIDGES = 13;
// Degrees of pull at which the last bridge gives way.
const TEAR_ANGLE = 30;
// How far a bridge stretches before it snaps, in px.
const STRETCH = 30;
// How much the intact bridges hold the strip back, 0 to 1.
const RESISTANCE = 0.45;
const GRAVITY = 2400;
// How long a snapped bridge's fibres take to spring back, in s.
const RETRACT = 0.17;
// How far the scissors travel for each snip (close and open again), in px,
// and how wide each blade opens from the closed position, in degrees.
const SNIP = 22;
const OPEN = 16;
// The scissors' pivot, in their drawing's own units.
const PIVOT = "13 12";
const STACKED = "(max-width: 900px)";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const rad = (deg: number) => (deg * Math.PI) / 180;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const f = (n: number) => n.toFixed(2);

type Point = { x: number; y: number };
type Bridge = Point & { mid: number };
/** The cut line, in the ticket's own pixels: down the strip's left edge side by side, along its top stacked. */
type Line = { stacked: boolean; bridges: Bridge[]; hinge: Point; hingeV: number; sign: number; travel: number; origin: Point };
type Phase = "idle" | "held" | "free" | "drop" | "return";

function measureLine(strip: HTMLElement, scissors: HTMLElement | null): Line {
  const stacked = window.matchMedia(STACKED).matches;
  const cross = stacked ? strip.offsetWidth : strip.offsetHeight;
  const at = (v: number): Point => (stacked ? { x: v, y: strip.offsetTop } : { x: strip.offsetLeft, y: v });
  const bridges = Array.from({ length: BRIDGES }, (_, i) => {
    const mid = ((i + 0.5) * cross) / BRIDGES;
    return { mid, ...at(mid) };
  });
  // The strip turns about the end of the line away from the scissors, so the
  // tear runs the way they cut: down from the top side by side, and right
  // from the left stacked.
  const hinge = at(cross);
  return {
    stacked,
    bridges,
    hinge,
    hingeV: cross,
    sign: stacked ? -1 : 1,
    // The scissors start at the near end of the line and stop with their tips at the far end.
    travel: Math.max(0, cross - (scissors?.offsetWidth ?? 0)),
    origin: { x: hinge.x - strip.offsetLeft, y: hinge.y - strip.offsetTop },
  };
}

/**
 * The event as a ticket: the body (passed in as children) and a barcode strip
 * past a dashed cut line, which tears off to go to the registration form.
 * Enter or Space tears it from the keyboard.
 */
export function EventTicket({
  slug,
  title,
  registerUrl,
  style,
  children,
}: {
  slug: string;
  title: string;
  registerUrl: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const reduce = useReducedMotion() ?? false;
  const [torn, setTorn] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  const ticketRef = useRef<HTMLElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const fibres = useRef<(SVGPathElement | null)[]>([]);
  const scissorsRef = useRef<HTMLSpanElement>(null);
  const upperHalf = useRef<SVGGElement>(null);
  const lowerHalf = useRef<SVGGElement>(null);
  const bars = useMemo(() => barcodeBars(slug), [slug]);
  // How far along the cut line the scissors have run: as far as the tear has gone.
  const cut = useSpring(0, { stiffness: 260, damping: 30 });

  // The blades snip as the scissors move: closing and opening again every
  // SNIP pixels of travel, and resting open.
  useEffect(() => {
    const snip = (travelled: number) => {
      const open = OPEN * (0.5 + 0.5 * Math.cos((travelled / SNIP) * Math.PI * 2));
      upperHalf.current?.setAttribute("transform", `rotate(${(-open).toFixed(2)} ${PIVOT})`);
      lowerHalf.current?.setAttribute("transform", `rotate(${open.toFixed(2)} ${PIVOT})`);
    };
    snip(cut.get());
    return cut.on("change", snip);
  }, [cut]);

  const sim = useRef({
    raf: 0,
    last: 0,
    phase: "idle" as Phase,
    id: null as number | null,
    line: null as Line | null,
    grab: { x: 0, y: 0 },
    start: { x: 0, y: 0 },
    point: { x: 0, y: 0 },
    a0: 0,
    theta: 0,
    thetaV: 0,
    sx: 0,
    sy: 0,
    vx: 0,
    vy: 0,
    spin: 0,
    pvx: 0,
    pvy: 0,
    pt: 0,
    fade: 1,
    age: 0,
    bx: 0,
    bv: 0,
    snapped: [] as boolean[],
    snapAt: [] as number[],
    span: [] as number[],
  });
  const reduceRef = useRef(reduce);
  useEffect(() => {
    reduceRef.current = reduce;
  }, [reduce]);

  /** Draws the strip, the body's recoil, and the fibres of every bridge. Returns whether fibres are still springing back. */
  const paint = useCallback((now: number) => {
    const s = sim.current;
    const line = s.line;
    const strip = stripRef.current;
    const body = bodyRef.current;
    if (strip) {
      const turn = (s.theta * (line?.sign ?? 1) * 180) / Math.PI;
      strip.style.transform = s.theta || s.sx || s.sy ? `translate(${f(s.sx)}px, ${f(s.sy)}px) rotate(${turn.toFixed(3)}deg)` : "";
      strip.style.opacity = s.fade < 1 ? s.fade.toFixed(3) : "";
    }
    if (body) body.style.transform = s.bx ? `translate${line?.stacked ? "Y" : "X"}(${f(s.bx)}px)` : "";
    if (!line) return false;
    const cos = Math.cos(s.theta * line.sign);
    const sin = Math.sin(s.theta * line.sign);
    const lx = line.stacked ? 1.6 : 0;
    const ly = line.stacked ? 0 : 1.6;
    const live = s.phase !== "idle" && !reduceRef.current;
    let busy = false;
    line.bridges.forEach((b, i) => {
      const near = fibres.current[i * 2];
      const far = fibres.current[i * 2 + 1];
      if (!near || !far) return;
      const dx = b.x - line.hinge.x;
      const dy = b.y - line.hinge.y;
      const tx = line.hinge.x + dx * cos - dy * sin + s.sx;
      const ty = line.hinge.y + dx * sin + dy * cos + s.sy;
      const ox = b.x + (line.stacked ? 0 : s.bx);
      const oy = b.y + (line.stacked ? s.bx : 0);
      const gx = tx - ox;
      const gy = ty - oy;
      const gap = Math.hypot(gx, gy);
      if (!s.snapped[i]) {
        // Still holding: two fibres stretch across the gap, thinning as they go.
        if (!live || gap < 0.35) {
          near.style.opacity = "0";
          far.style.opacity = "0";
          return;
        }
        const k = clamp(gap / STRETCH, 0, 1);
        const sag = gap * 0.18;
        const w = (1.7 - 1.15 * k).toFixed(2);
        const mx = (line.stacked ? sag : 0) + gx / 2;
        const my = (line.stacked ? 0 : sag) + gy / 2;
        near.setAttribute("d", `M${f(ox - lx)},${f(oy - ly)}Q${f(ox - lx + mx)},${f(oy - ly + my)} ${f(tx - lx)},${f(ty - ly)}`);
        far.setAttribute("d", `M${f(ox + lx)},${f(oy + ly)}Q${f(ox + lx + gx - mx)},${f(oy + ly + gy - my)} ${f(tx + lx)},${f(ty + ly)}`);
        near.style.strokeWidth = w;
        far.style.strokeWidth = w;
        near.style.opacity = "1";
        far.style.opacity = "1";
        s.span[i] = gap;
        return;
      }
      // Snapped: the two ends spring back to their own pieces.
      const t = (now - s.snapAt[i]) / 1000 / RETRACT;
      if (!live || t >= 1 || !s.snapAt[i]) {
        near.style.opacity = "0";
        far.style.opacity = "0";
        return;
      }
      busy = true;
      const left = (1 - t) * (1 - t);
      const len = (s.span[i] || STRETCH) * 0.5 * left;
      const ux = gap > 0.01 ? gx / gap : 1;
      const uy = gap > 0.01 ? gy / gap : 0;
      near.setAttribute("d", `M${f(ox)},${f(oy)}L${f(ox + ux * len)},${f(oy + uy * len)}`);
      far.setAttribute("d", `M${f(tx)},${f(ty)}L${f(tx - ux * len)},${f(ty - uy * len)}`);
      near.style.strokeWidth = "0.9";
      far.style.strokeWidth = "0.9";
      near.style.opacity = left.toFixed(2);
      far.style.opacity = left.toFixed(2);
    });
    return busy;
  }, []);

  /** The strip has come free and gone. */
  const finish = useCallback(() => {
    if (stripRef.current) stripRef.current.style.visibility = "hidden";
    setTorn(true);
  }, []);

  // The simulation loop, kept in a ref so each frame can schedule the next.
  const stepRef = useRef<(now: number) => void>(() => {});
  useEffect(() => {
    stepRef.current = (now: number) => {
      const s = sim.current;
      const line = s.line;
      const dt = clamp((now - s.last) / 1000, 0.001, 0.034);
      s.last = now;
      const limit = rad(TEAR_ANGLE);
      if (line && s.phase === "held") {
        // The strip follows the pull about the hinge, held back by the bridges still intact.
        const count = line.bridges.length;
        const intact = line.bridges.filter((_, i) => !s.snapped[i]).length;
        const follow = 0.92 * (1 - clamp(RESISTANCE, 0, 0.95) * (intact / count));
        const angle = Math.atan2(s.point.y - line.hinge.y, s.point.x - line.hinge.x);
        const want = clamp(wrap(angle - s.a0) * line.sign * follow, 0, limit + 0.1);
        s.theta += (want - s.theta) * (1 - Math.exp(-dt / 0.035));
        const away = clamp(((line.stacked ? s.point.y - s.start.y : s.point.x - s.start.x) || 0) * 0.05, -2, 4);
        const side = clamp(((line.stacked ? s.point.x - s.start.x : s.point.y - s.start.y) || 0) * 0.05, -3, 3);
        const px = line.stacked ? side : away;
        const py = line.stacked ? away : side;
        s.sx += (px - s.sx) * (1 - Math.exp(-dt / 0.05));
        s.sy += (py - s.sy) * (1 - Math.exp(-dt / 0.05));
        const slack = Math.hypot(s.sx, s.sy);
        let left = 0;
        line.bridges.forEach((b, i) => {
          if (s.snapped[i]) return;
          const d = Math.abs(b.mid - line.hingeV);
          if (2 * d * Math.sin(s.theta / 2) + slack > STRETCH || s.theta >= limit) {
            s.snapped[i] = true;
            s.snapAt[i] = now;
            s.bv -= 560 / count;
          } else left += 1;
        });
        cut.set(((count - left) / count) * line.travel);
        if (left === 0) {
          s.phase = "free";
          s.bv -= 150;
          if (ticketRef.current) ticketRef.current.dataset.free = "";
        }
      } else if (line && s.phase === "free") {
        // Torn free, it hangs from the pointer.
        const cos = Math.cos(s.theta * line.sign);
        const sin = Math.sin(s.theta * line.sign);
        const gx = s.grab.x - line.hinge.x;
        const gy = s.grab.y - line.hinge.y;
        const wx = s.point.x - line.hinge.x - (gx * cos - gy * sin);
        const wy = s.point.y - line.hinge.y - (gx * sin + gy * cos);
        s.sx += (wx - s.sx) * (1 - Math.exp(-dt / 0.045));
        s.sy += (wy - s.sy) * (1 - Math.exp(-dt / 0.045));
        const hang = limit * 0.55 + clamp(s.pvx * 0.0009 * line.sign, -0.3, 0.3);
        s.theta += (hang - s.theta) * (1 - Math.exp(-dt / 0.12));
      } else if (s.phase === "drop") {
        // Let go, it falls, turning, and fades.
        s.age += dt;
        s.vy += GRAVITY * dt;
        s.sx += s.vx * dt;
        s.sy += s.vy * dt;
        s.theta += s.spin * dt;
        if (s.age > 0.16) s.fade = clamp(1 - (s.age - 0.16) / 0.42, 0, 1);
        if (s.fade <= 0) {
          s.phase = "idle";
          finish();
        }
      } else if (s.phase === "return") {
        // Let go while still held on: it swings back into place.
        s.thetaV += (-300 * s.theta - 24 * s.thetaV) * dt;
        s.theta += s.thetaV * dt;
        s.sx += (0 - s.sx) * (1 - Math.exp(-dt / 0.07));
        s.sy += (0 - s.sy) * (1 - Math.exp(-dt / 0.07));
        if (Math.abs(s.theta) < 0.0008 && Math.abs(s.thetaV) < 0.01 && Math.hypot(s.sx, s.sy) < 0.05) {
          Object.assign(s, { theta: 0, thetaV: 0, sx: 0, sy: 0, phase: "idle" });
        }
      }
      // The body recoils a little as bridges snap.
      s.bv += (-520 * s.bx - 30 * s.bv) * dt;
      s.bx += s.bv * dt;
      const busy = paint(now);
      const moving = Math.abs(s.bx) > 0.02 || Math.abs(s.bv) > 0.5;
      if (s.phase !== "idle" || moving || busy) s.raf = requestAnimationFrame((t) => stepRef.current(t));
      else {
        s.bx = 0;
        s.bv = 0;
        paint(now);
        s.raf = 0;
      }
    };
  }, [cut, finish, paint]);

  const run = () => {
    const s = sim.current;
    if (s.raf) return;
    s.last = performance.now();
    s.raf = requestAnimationFrame((t) => stepRef.current(t));
  };

  /** Mends the ticket: the strip back in place, every bridge whole. */
  const reset = useCallback(() => {
    const s = sim.current;
    cancelAnimationFrame(s.raf);
    Object.assign(s, { raf: 0, phase: "idle", id: null, theta: 0, thetaV: 0, sx: 0, sy: 0, fade: 1, age: 0, bx: 0, bv: 0, snapped: [], snapAt: [], span: [] });
    if (stripRef.current) stripRef.current.style.visibility = "";
    if (ticketRef.current) delete ticketRef.current.dataset.free;
    cut.jump(0);
    setTorn(false);
    paint(performance.now());
  }, [cut, paint]);

  // A second after the strip is gone, off to the form.
  useEffect(() => {
    if (!torn) return;
    const timer = window.setTimeout(() => window.location.assign(registerUrl), REDIRECT_MS);
    return () => window.clearTimeout(timer);
  }, [torn, registerUrl]);

  // Coming back from the form restores the page as it was left, torn; mend it.
  useEffect(() => {
    const mend = (event: PageTransitionEvent) => {
      if (event.persisted) reset();
    };
    window.addEventListener("pageshow", mend);
    return () => window.removeEventListener("pageshow", mend);
  }, [reset]);

  useEffect(() => {
    const s = sim.current;
    return () => cancelAnimationFrame(s.raf);
  }, []);

  const local = (event: PointerEvent): Point => {
    const box = ticketRef.current!.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  /** Tears it at once, from the keyboard or with reduced motion. */
  const tearNow = () => {
    const s = sim.current;
    cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.phase = "idle";
    finish();
  };

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const s = sim.current;
    const strip = stripRef.current;
    if (torn || !strip || event.button !== 0 || s.id !== null || s.phase === "drop") return;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {}
    const p = local(event);
    s.id = event.pointerId;
    s.start = p;
    s.point = p;
    s.pt = performance.now();
    s.pvx = 0;
    s.pvy = 0;
    if (s.theta < 0.01 || !s.line) {
      s.line = measureLine(strip, scissorsRef.current);
      strip.style.transformOrigin = `${s.line.origin.x}px ${s.line.origin.y}px`;
    }
    const line = s.line;
    const cos = Math.cos(-s.theta * line.sign);
    const sin = Math.sin(-s.theta * line.sign);
    const ux = p.x - s.sx - line.hinge.x;
    const uy = p.y - s.sy - line.hinge.y;
    s.grab = { x: line.hinge.x + ux * cos - uy * sin, y: line.hinge.y + ux * sin + uy * cos };
    s.a0 = Math.atan2(s.grab.y - line.hinge.y, s.grab.x - line.hinge.x) - (s.theta * line.sign) / 0.92;
    s.phase = "held";
    s.thetaV = 0;
    setGrabbing(true);
    run();
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const s = sim.current;
    if (s.id !== event.pointerId) return;
    const p = local(event);
    const now = performance.now();
    const dt = Math.max(0.004, (now - s.pt) / 1000);
    s.pvx += ((p.x - s.point.x) / dt - s.pvx) * 0.35;
    s.pvy += ((p.y - s.point.y) / dt - s.pvy) * 0.35;
    s.pt = now;
    s.point = p;
    if (reduceRef.current && Math.hypot(p.x - s.start.x, p.y - s.start.y) > 28) {
      s.id = null;
      setGrabbing(false);
      tearNow();
    }
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const s = sim.current;
    if (s.id !== event.pointerId) return;
    s.id = null;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {}
    setGrabbing(false);
    if (s.phase === "free") {
      const still = performance.now() - s.pt > 80;
      s.vx = still ? 0 : clamp(s.pvx, -1600, 1600);
      s.vy = still ? 0 : clamp(s.pvy, -1600, 1200);
      s.spin = clamp(s.vx * 0.004, -6, 6) + 1.2 * (s.line?.sign ?? 1);
      s.age = 0;
      s.phase = "drop";
    } else if (s.phase === "held") {
      s.phase = "return";
    }
    run();
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (torn || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    if (!event.repeat) tearNow();
  }

  return (
    <article
      ref={ticketRef}
      className="utc-ticket"
      aria-labelledby="utc-ticket-title"
      data-torn={torn || undefined}
      data-grabbing={grabbing || undefined}
      style={style}
    >
      <div ref={bodyRef} className="utc-ticket-body">{children}</div>

      {/* The paper fibres that stretch across the cut line as the strip is pulled. */}
      <svg className="utc-ticket-fibres" aria-hidden="true">
        {Array.from({ length: BRIDGES }, (_, i) => (
          <g key={i}>
            <path ref={(el) => { fibres.current[i * 2] = el; }} />
            <path ref={(el) => { fibres.current[i * 2 + 1] = el; }} />
          </g>
        ))}
      </svg>

      {/* Scissors on the dashed line, pointing along it from its start: they
          run along the line as far as the tear has gone, snipping as they
          go. Each half is a handle and the blade across the pivot from it,
          so opening the blades spreads the handles too. */}
      <span ref={scissorsRef} className="utc-ticket-scissors" aria-hidden="true">
        <motion.svg viewBox="0 0 32 24" style={{ x: cut }}>
          <g ref={upperHalf}>
            <circle className="utc-ticket-scissors-ring" cx="5.5" cy="18.5" r="3.4" />
            <path className="utc-ticket-scissors-arm" d="M8.3 16.4 13 12" />
            <path className="utc-ticket-scissors-blade" d="M11.5 9.4 31 11.8 11.5 12.6Z" />
          </g>
          <g ref={lowerHalf}>
            <circle className="utc-ticket-scissors-ring" cx="5.5" cy="5.5" r="3.4" />
            <path className="utc-ticket-scissors-arm" d="M8.3 7.6 13 12" />
            <path className="utc-ticket-scissors-blade" d="M11.5 11.4 31 12.2 11.5 14.6Z" />
          </g>
          <circle className="utc-ticket-scissors-pivot" cx="13" cy="12" r="1.3" />
        </motion.svg>
      </span>

      <div
        ref={stripRef}
        className="utc-ticket-strip"
        role="button"
        tabIndex={torn ? -1 : 0}
        aria-label={`Tear off the ticket to register for ${title}`}
        aria-disabled={torn || undefined}
        data-cursor="grab"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onLostPointerCapture={onPointerUp}
        onKeyDown={onKeyDown}
        onDragStart={(event) => event.preventDefault()}
      >
        <svg className="utc-ticket-barcode" viewBox={`0 0 82 ${BARCODE_HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
          {bars.map((bar) => (
            <rect key={bar.y} x="0" y={bar.y} width="82" height={bar.height} />
          ))}
        </svg>
        {/* Phones: the same bars stood upright, running across the strip. */}
        <svg
          className="utc-ticket-barcode utc-ticket-barcode-wide"
          viewBox={`0 0 ${BARCODE_HEIGHT} 82`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {bars.map((bar) => (
            <rect key={bar.y} x={bar.y} y="0" width={bar.height} height="82" />
          ))}
        </svg>
        <span aria-hidden="true">Admit one</span>
      </div>
      <span className="sr-only" role="status">{torn ? "Ticket torn. Opening the registration form." : ""}</span>
    </article>
  );
}
