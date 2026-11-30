// The outlines of the ticket's two pieces, as CSS clip-path polygons: the body
// (poster stub and details) and the barcode strip that tears off it.
//
// The edge they share is drawn as a row of teeth whose depth is the CSS
// variable --tear: 0 while the ticket is whole, so the edge is straight, and a
// few pixels once it is torn, so both pieces show a ragged edge. Both outlines
// keep the same points either way, so the change can animate.
//
// Side by side the strip sits right of the body; stacked on small screens it
// sits below it. The outer corners carry the brand cut, --ticket-cut.

const CUT = "var(--ticket-cut)";
const TEAR = "var(--tear)";

const share = (step: number, teeth: number) => `${((step / teeth) * 100).toFixed(3)}%`;

/** Whether the tooth at `step` is cut into the body (odd steps). */
const inBody = (step: number) => step % 2 === 1;

/** Whether it is cut into the strip: the even steps, bar the two ends, which stay flush. */
const inStrip = (step: number, teeth: number) => step % 2 === 0 && step > 0 && step < teeth;

export function tearClips(teeth: number) {
  const steps = Array.from({ length: teeth + 1 }, (_, step) => step);
  const backwards = [...steps].reverse();

  // Side by side: the body's right edge, top to bottom, and the strip's left edge, bottom to top.
  const bodyRight = steps.map((step) => `${inBody(step) ? `calc(100% - ${TEAR})` : "100%"} ${share(step, teeth)}`);
  const stripLeft = backwards.map((step) => `${inStrip(step, teeth) ? TEAR : "0px"} ${share(step, teeth)}`);

  // Stacked: the body's bottom edge, right to left, and the strip's top edge, left to right.
  const bodyBottom = backwards.map((step) => `${share(step, teeth)} ${inBody(step) ? `calc(100% - ${TEAR})` : "100%"}`);
  const stripTop = steps.map((step) => `${share(step, teeth)} ${inStrip(step, teeth) ? TEAR : "0px"}`);

  return {
    bodySide: `polygon(${CUT} 0, ${bodyRight.join(", ")}, ${CUT} 100%, 0 calc(100% - ${CUT}), 0 ${CUT})`,
    stripSide: `polygon(calc(100% - ${CUT}) 0, 100% ${CUT}, 100% calc(100% - ${CUT}), calc(100% - ${CUT}) 100%, ${stripLeft.join(", ")})`,
    bodyStacked: `polygon(${CUT} 0, calc(100% - ${CUT}) 0, 100% ${CUT}, ${bodyBottom.join(", ")}, 0 ${CUT})`,
    stripStacked: `polygon(${stripTop.join(", ")}, 100% calc(100% - ${CUT}), calc(100% - ${CUT}) 100%, ${CUT} 100%, 0 calc(100% - ${CUT}))`,
  };
}
