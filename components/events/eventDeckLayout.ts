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

// Each card further back is this much smaller and more turned.
const SHRINK = 0.07;
const TURN = 2.2;

/** Share of a card's width that each card behind is shifted to the right. */
export function spreadFor(compact: boolean) {
  return compact ? 0.22 : 0.3;
}

/**
 * How a card at `depth` sits in the fan, relative to the top card's width.
 * Cards past the fan stack up, unseen, behind its last card.
 */
export function fanPose(depth: number, spread: number) {
  const place = Math.min(depth, FAN_SIZE - 1);
  return {
    x: place * spread,
    scale: 1 - place * SHRINK,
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
