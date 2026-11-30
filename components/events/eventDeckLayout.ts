// Pure layout maths for the events deck: where each poster sits in the fanned
// stack, and how a change of event moves the cards.

/** How far behind the top card a poster sits: 0 is the top card. */
export function depthOf(index: number, active: number, count: number) {
  return count > 0 ? (((index - active) % count) + count) % count : 0;
}

/**
 * The shortest signed move from one event to another round the loop:
 * positive goes forward (next), negative goes back (previous).
 */
export function stepBetween(from: number, to: number, count: number) {
  if (count <= 0) return 0;
  const forward = depthOf(to, from, count);
  return forward <= count / 2 ? forward : forward - count;
}

/** How many cards the fan shows; any further back wait hidden behind the last. */
export const FAN_SIZE = 6;

// Each card further back is this share of the size of the one in front, so
// the top card clearly leads and the rest step down towards the back.
const SHRINK = 0.88;
const TURN = 2.2;
// Each card's strip is this share of the width of the strip in front of it.
const NARROW = 0.85;

/**
 * Width of the strip the first card behind shows past the top card, in
 * top-card widths. Strips further back narrow a little each time.
 */
export function spreadFor(compact: boolean) {
  return compact ? 0.2 : 0.27;
}

/** Where the right edge of the card at `place` sits, in top-card widths. */
function rightEdge(place: number, spread: number) {
  return 1 + (spread * (1 - NARROW ** place)) / (1 - NARROW);
}

/**
 * How a card at `depth` sits in the fan, relative to the top card's width.
 * Cards scale from their left edge, so `x` puts each card's right edge a
 * strip past the one in front. Cards past the fan stack up, unseen, behind
 * its last card.
 */
export function fanPose(depth: number, spread: number) {
  const place = Math.min(depth, FAN_SIZE - 1);
  const scale = SHRINK ** place;
  return {
    x: rightEdge(place, spread) - scale,
    scale,
    rotate: place * TURN,
    shade: Math.min(0.45, place * 0.1),
    shown: depth < FAN_SIZE,
  };
}

/** The fan's total width, in top-card widths. */
export function fanWidth(count: number, spread: number) {
  let widest = 1;
  for (let depth = 1; depth < Math.min(count, FAN_SIZE); depth++) {
    const pose = fanPose(depth, spread);
    widest = Math.max(widest, pose.x + pose.scale);
  }
  return widest;
}

/**
 * Whether a card passes round the front of the deck during a move: when going
 * forward, the cards that were in front are dealt to the back; when going
 * back, the cards from the back come round to the front.
 */
export function wrapsDuringMove(previousDepth: number, step: number, count: number) {
  if (step > 0) return previousDepth < step;
  if (step < 0) return previousDepth >= count + step;
  return false;
}
