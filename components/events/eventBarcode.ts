// The decorative barcode on an event's ticket: horizontal bars stacked down a
// strip, drawn from the event's slug so each ticket has its own pattern.

export const BARCODE_HEIGHT = 240;

/** A small seeded random generator (mulberry32), so a slug always gives the same bars. */
function seeded(text: string) {
  let seed = 0;
  for (const char of text) seed = (Math.imul(seed, 31) + char.charCodeAt(0)) | 0;
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Bars as `y` and `height`, filling the strip from top to bottom. */
export function barcodeBars(slug: string) {
  const random = seeded(slug);
  const bars: { y: number; height: number }[] = [];
  let y = 0;
  while (true) {
    // Mostly thin bars, with the odd thick one, and narrow gaps between.
    const height = random() < 0.2 ? 9 + Math.floor(random() * 4) : 3 + Math.floor(random() * 3);
    if (y + height > BARCODE_HEIGHT) break;
    bars.push({ y, height });
    y += height + 4 + Math.floor(random() * 3);
  }
  return bars;
}
