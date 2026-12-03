"use client";

import { useEffect, useRef } from "react";
import { getGridGeometry, GRID_BLOCK_SIZE as BLOCK_SIZE } from "./gridGeometry";

const HIGHLIGHT_DURATION = 300;

type Block = {
  element: HTMLDivElement;
  highlightEndTime: number;
};

type FillCell = {
  element: HTMLDivElement;
  threshold: number;
  filled: boolean;
};

// How far down the section the arc reaches at its centre; also its radius.
const ARC_DEPTH = 0.8;

// Below this width the section's content stacks under the arc, so the arc is
// fitted to the elements marked data-arc-cover instead (see fitNarrowArc).
const NARROW_ARC_WIDTH = 640;

// On those screens, how far below the data-arc-cover elements the cobalt
// ends: the gap the Teams page's footer had, now kept on every page.
const NARROW_ARC_GAP = 32;

// Set on a narrow arc section: how far its content must move down so the
// cobalt ends on a grid line (see fitNarrowArc).
const ROW_SHIFT_PROPERTY = "--grid-row-shift";

// Set on an arc section with a filled part-row: that row's height, so the
// section paints its own background in the fill colour behind it (see build).
const EDGE_FILL_PROPERTY = "--grid-edge-fill";

// Cut-off score for the dissolve band: 0.55 leaves the top row nearly full,
// the second row across about the middle half, and a few ragged centre cells
// in the third.
const DISSOLVE_KEEP = 0.55;

// Stable 0..1 noise per cell, so the dissolve pattern is the same every time.
function cellNoise(row: number, column: number) {
  const s = Math.sin(row * 127.1 + column * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// Fills its positioned parent. Every instance snaps to one 60px lattice
// anchored to the page (columns centred on the page width, rows counted from
// the top of the document), so grid lines run straight across section edges.
//
// `dissolveRows`: as the section scrolls up, the previous section's colour
// creeps down into its top rows block by block, top row first, and stays as a
// stepped downward chevron with ragged pixels.
//
// `arc`: cells inside a semicircle hanging from the top centre (radius
// ARC_DEPTH of the height) fill with the dissolve colour as the section
// scrolls into view, from the top centre outwards.
//
// `dissolveMinWidth`: below this section width there is no chevron, and the
// grid starts plain under the section above. With `keepEdgeRow`, the
// part-row at the top still takes the previous section's colour there, so the
// section's own colour starts on a full grid line.
//
// `mergeEdgeRow`: when the section's top cuts the first row down to a sliver
// (under half a cell), the line below it is hidden, so the sliver reads as
// part of the first full row rather than a short row of its own.
//
// Both reverse when scrolling back up.
export function InteractiveGrid({
  dissolveRows = 0,
  dissolveMinWidth = 0,
  keepEdgeRow = false,
  mergeEdgeRow = false,
  arc = false,
}: {
  dissolveRows?: number;
  dissolveMinWidth?: number;
  keepEdgeRow?: boolean;
  mergeEdgeRow?: boolean;
  arc?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let blocks: Block[] = [];
    let columnCount = 0;
    let rowCount = 0;
    let offsetX = 0;
    let offsetY = 0;
    const activeBlocks = new Set<Block>();
    let fillCells: FillCell[] = [];
    let expiryFrame = 0;
    let resizeFrame = 0;
    let scrollFrame = 0;
    let previousLayout: { width: number; height: number; pageTop: number } | undefined;

    function build() {
      const width = container!.clientWidth;
      const pageTop = container!.getBoundingClientRect().top + window.scrollY;
      const geometry = getGridGeometry(width, pageTop);
      // Before measuring the height, which the shift changes.
      const coverEdge = arc && width < NARROW_ARC_WIDTH ? fitNarrowArc(geometry.offsetY) : undefined;
      if (coverEdge === undefined) clearNarrowArcShift();
      const height = container!.clientHeight;
      const dissolve = width < dissolveMinWidth ? 0 : dissolveRows;

      // Scroll-lock/overlay changes can notify the body observer without
      // changing this grid. Keep the existing cells (and highlights) in place.
      if (
        previousLayout?.width === width &&
        previousLayout.height === height &&
        previousLayout.pageTop === pageTop
      ) return;
      previousLayout = { width, height, pageTop };

      container!.replaceChildren();
      blocks = [];
      activeBlocks.clear();

      columnCount = geometry.columnCount;
      offsetX = geometry.offsetX;
      offsetY = geometry.offsetY;
      rowCount = Math.ceil((height - offsetY) / BLOCK_SIZE);

      const fragment = document.createDocumentFragment();

      // Row-major, so a block's index is row * columns + column.
      for (let row = 0; row < rowCount; row++) {
        for (let column = 0; column < columnCount; column++) {
          const element = document.createElement("div");
          element.className = "block";
          element.style.width = `${BLOCK_SIZE}px`;
          element.style.height = `${BLOCK_SIZE}px`;
          element.style.left = `${column * BLOCK_SIZE + offsetX}px`;
          element.style.top = `${row * BLOCK_SIZE + offsetY}px`;
          fragment.appendChild(element);
          blocks.push({ element, highlightEndTime: 0 });
        }
      }

      container!.appendChild(fragment);

      fillCells = [];

      // A section's top rarely sits on a lattice line, so row 0 is usually a
      // part-row whose cells straddle the edge, with the rest of each cell in
      // the section above. That row takes the previous section's colour for
      // good, so every cell reads as one colour and the patterns below start
      // on a full grid line.
      const partial = (dissolve || (keepEdgeRow && dissolveRows) || arc) && offsetY < -0.5 ? 1 : 0;
      for (let column = 0; column < columnCount * partial; column++) {
        blocks[column].element.classList.add("fill");
      }
      // With no chevron under it (keepEdgeRow below dissolveMinWidth), a
      // strip of the fill colour sits behind that row, so its hairlines blend
      // over the fill like the section above's instead of over this section's
      // colour showing through the cells' anti-aliased edges.
      if (partial && !dissolve && !arc) {
        const backing = document.createElement("div");
        backing.className = "edge-fill";
        backing.style.height = `${BLOCK_SIZE + offsetY}px`;
        container!.prepend(backing);
      }
      // An arc section paints the strip as its own background instead: at
      // fractional zoom the seam with the section above falls inside a device
      // pixel, and a strip inside the grid still lets this section's colour
      // bleed into that pixel as a faint extra line.
      if (arc && partial) {
        container!.parentElement?.style.setProperty(EDGE_FILL_PROPERTY, `${BLOCK_SIZE + offsetY}px`);
      } else {
        clearEdgeFill();
      }

      if (mergeEdgeRow && !partial && rowCount > 1 && BLOCK_SIZE + offsetY < BLOCK_SIZE / 2) {
        for (let column = 0; column < columnCount; column++) {
          blocks[column].element.classList.add("merge-below");
          blocks[columnCount + column].element.classList.add("merge-above");
        }
      }

      const centre = (columnCount - 1) / 2;

      // The chevron for a band `bandRows` deep: the cells it fills.
      const chevron = (bandRows: number) => {
        const cells: (FillCell & { row: number; column: number })[] = [];
        for (let band = 0; band < bandRows; band++) {
          const row = band + partial;
          const depth = (bandRows - band) / bandRows;
          for (let column = 0; column < columnCount; column++) {
            const spread = centre ? Math.abs(column - centre) / centre : 0;
            // Keyed on the band row, not the section row, so every section
            // boundary gets the same chevron whether or not it has a part-row.
            const noise = cellNoise(band, column);
            // Higher rows and centre columns score higher; only cells above
            // DISSOLVE_KEEP are part of the final chevron.
            const score = 0.15 + depth * 0.55 - spread * 0.25 + noise * 0.2;
            if (score <= DISSOLVE_KEEP) continue;

            // The top row starts filling once the edge is about 50px into the
            // viewport, so the straight edge is only briefly on screen.
            cells.push({
              element: blocks[row * columnCount + column].element,
              threshold: 0.08 + (1 - depth) * 0.6 + noise * 0.1,
              filled: false,
              row,
              column,
            });
          }
        }
        return cells;
      };

      // Narrow screens put the content closer under the chevron's deepest
      // cells. If any would land behind an element marked
      // data-dissolve-clear (cobalt type that would vanish on a cobalt
      // cell), the chevron is drawn shallower until none do.
      // Measured round the text itself rather than its block, and widened
      // by a cell each side to allow for content sliding in sideways.
      const box = container!.getBoundingClientRect();
      const clear = [
        ...(container!.parentElement?.querySelectorAll<HTMLElement>("[data-dissolve-clear]") ?? []),
      ].map((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect();
      });
      const overlapsClear = ({ row, column }: { row: number; column: number }) => {
        const left = box.left + column * BLOCK_SIZE + offsetX;
        const top = box.top + row * BLOCK_SIZE + offsetY;
        return clear.some(
          (rect) =>
            rect.width > 0 &&
            left < rect.right + BLOCK_SIZE &&
            left + BLOCK_SIZE > rect.left - BLOCK_SIZE &&
            top < rect.bottom &&
            top + BLOCK_SIZE > rect.top,
        );
      };

      let bandRows = Math.min(dissolve, rowCount - partial);
      let cells = chevron(bandRows);
      while (bandRows > 0 && cells.some(overlapsClear)) {
        bandRows--;
        cells = chevron(bandRows);
      }
      fillCells = cells;

      if (coverEdge !== undefined) {
        // Narrow: every row down to that line fills right across, from the
        // top centre outwards.
        const fillRows = Math.min(rowCount, Math.round((coverEdge - offsetY) / BLOCK_SIZE));
        for (let row = partial; row < fillRows; row++) {
          const y = Math.max(0, row * BLOCK_SIZE + offsetY + BLOCK_SIZE / 2);
          for (let column = 0; column < columnCount; column++) {
            const x = column * BLOCK_SIZE + offsetX + BLOCK_SIZE / 2 - width / 2;
            const distance = Math.hypot(x / (width / 2), y / coverEdge) / Math.SQRT2;
            fillCells.push({
              element: blocks[row * columnCount + column].element,
              threshold: 0.1 + distance * 0.65 + cellNoise(row, column) * 0.15,
              filled: false,
            });
          }
        }
      } else if (arc) {
        // A true semicircle, so its sides drop steeply from the top edge and
        // the top-left and top-right corners stay the section's own colour.
        const { radiusX, radiusY } = arcRadii(width, height);

        const rowCentre = (row: number) =>
          Math.max(0, row * BLOCK_SIZE + offsetY + BLOCK_SIZE / 2);
        const reachAt = (y: number) =>
          radiusX * Math.sqrt(Math.max(0, 1 - (y / radiusY) ** 2));
        const columnX = (column: number) =>
          column * BLOCK_SIZE + offsetX + BLOCK_SIZE / 2 - width / 2;
        const cellsWithin = (reach: number) => {
          let count = 0;
          for (let column = 0; column < columnCount; column++) {
            if (Math.abs(columnX(column)) <= reach) count++;
          }
          return count;
        };

        // If the top row is exactly as wide as the one below, the edge would
        // run two cells straight down at the top corners; one more cell on
        // each side of the top row makes it step out instead.
        const topReach = reachAt(rowCentre(partial));
        const widenTop =
          cellsWithin(topReach) === cellsWithin(reachAt(rowCentre(partial + 1)));

        for (let row = partial; row < rowCount; row++) {
          const y = rowCentre(row);
          if (y >= radiusY) break;
          const reach =
            row === partial && widenTop ? topReach + BLOCK_SIZE : reachAt(y);
          for (let column = 0; column < columnCount; column++) {
            const x = columnX(column);
            if (Math.abs(x) > reach) continue;
            const distance = Math.hypot(x / radiusX, y / radiusY);

            fillCells.push({
              element: blocks[row * columnCount + column].element,
              threshold: 0.1 + distance * 0.65 + cellNoise(row, column) * 0.15,
              filled: false,
            });
          }
        }
      }

      updateFills();
    }

    // Wide sections: a semicircle ARC_DEPTH of the height deep.
    function arcRadii(width: number, height: number) {
      const radiusY = height * ARC_DEPTH;
      return { radiusX: Math.min(radiusY, width / 2), radiusY };
    }

    // Narrow ones (the footer on phones): the cobalt block ends on a grid
    // line NARROW_ARC_GAP below the data-arc-cover elements, so white type on
    // it stays on cobalt and the links below stay on white. The rows stay on
    // the page lattice, so they line up with the section above; instead the
    // section's content moves down (by --grid-row-shift) to bring that line
    // to the right place. The shift is under one cell, plus one more cell if
    // the covers' content would otherwise start inside the filled part-row at
    // the top: white type there shows on that row before the block fills in
    // behind it. Either way the content then sits the same distance below the
    // first full grid line, and the block ends at the same place, on every
    // page. Returns that line's depth, or undefined without covers.
    function fitNarrowArc(latticeOffset: number) {
      const section = container!.parentElement;
      const covers = [...(section?.querySelectorAll<HTMLElement>("[data-arc-cover]") ?? [])];
      if (!section || !covers.length) return undefined;

      const top = container!.getBoundingClientRect().top;
      const shifted = parseFloat(section.style.getPropertyValue(ROW_SHIFT_PROPERTY)) || 0;
      const bottom = Math.max(...covers.map((cover) => cover.getBoundingClientRect().bottom));
      // Measured round the content itself rather than the covers' boxes,
      // whose padding takes the shift.
      const contentTop = Math.min(
        ...covers.map((cover) => {
          const range = document.createRange();
          range.selectNodeContents(cover);
          return range.getBoundingClientRect().top;
        }),
      );
      // Where the line and the content would fall with no shift.
      const edge = bottom - top - shifted + NARROW_ARC_GAP;
      const unshiftedTop = contentTop - top - shifted;
      const partRow = latticeOffset < -0.5 ? BLOCK_SIZE + latticeOffset : 0;
      let shift = (((latticeOffset - edge) % BLOCK_SIZE) + BLOCK_SIZE) % BLOCK_SIZE;
      if (unshiftedTop + shift < partRow) shift += BLOCK_SIZE;
      section.style.setProperty(ROW_SHIFT_PROPERTY, `${shift}px`);
      return edge + shift;
    }

    function clearNarrowArcShift() {
      container!.parentElement?.style.removeProperty(ROW_SHIFT_PROPERTY);
    }

    function clearEdgeFill() {
      container!.parentElement?.style.removeProperty(EDGE_FILL_PROPERTY);
    }

    // 0 while the section's top is at the bottom of the viewport. Dissolve: 1
    // once it has risen 65% of the way up, so the chevron is complete when the
    // section's content reveals at the middle of the viewport. Arc: 1 once the
    // whole section is on screen.
    function updateFills() {
      scrollFrame = 0;
      if (!fillCells.length) return;

      const top = container!.getBoundingClientRect().top;
      const viewport = window.innerHeight;
      const span = arc ? container!.clientHeight : viewport * 0.65;
      const progress = Math.min(1, Math.max(0, (viewport - top) / span));

      for (const cell of fillCells) {
        const filled = progress >= cell.threshold;
        if (filled !== cell.filled) {
          cell.filled = filled;
          cell.element.classList.toggle("fill", filled);
        }
      }
    }

    function handleScroll() {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(updateFills);
    }

    function clampIndex(value: number, count: number) {
      return Math.min(count - 1, Math.max(0, value));
    }

    function expireHighlights() {
      expiryFrame = 0;
      const now = Date.now();

      for (const block of activeBlocks) {
        if (now > block.highlightEndTime) {
          block.element.classList.remove("highlight");
          block.highlightEndTime = 0;
          activeBlocks.delete(block);
        }
      }

      if (activeBlocks.size) {
        expiryFrame = requestAnimationFrame(expireHighlights);
      }
    }

    function highlight(block: Block, endTime: number) {
      block.element.classList.add("highlight");
      block.highlightEndTime = endTime;
      activeBlocks.add(block);

      if (!expiryFrame) {
        expiryFrame = requestAnimationFrame(expireHighlights);
      }
    }

    // Lights the cell under the pointer plus one random neighbour from the
    // surrounding 3x3 ring. `ceil - 1` puts a point on a cell edge in the
    // earlier cell.
    function handleMouseMove(event: MouseEvent) {
      if (!columnCount || !rowCount) return;

      const rect = container!.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      const column = clampIndex(
        Math.ceil((x - offsetX) / BLOCK_SIZE) - 1,
        columnCount,
      );
      const row = clampIndex(
        Math.ceil((y - offsetY) / BLOCK_SIZE) - 1,
        rowCount,
      );

      const endTime = Date.now() + HIGHLIGHT_DURATION;
      highlight(blocks[row * columnCount + column], endTime);

      const neighbours: Block[] = [];

      for (let rowOffset = -1; rowOffset <= 1; rowOffset++) {
        const neighbourRow = row + rowOffset;
        if (neighbourRow < 0 || neighbourRow >= rowCount) continue;

        for (let columnOffset = -1; columnOffset <= 1; columnOffset++) {
          const neighbourColumn = column + columnOffset;
          if (neighbourColumn < 0 || neighbourColumn >= columnCount) continue;
          if (rowOffset === 0 && columnOffset === 0) continue;

          neighbours.push(blocks[neighbourRow * columnCount + neighbourColumn]);
        }
      }

      if (neighbours.length === 0) return;

      highlight(
        neighbours[Math.floor(Math.random() * neighbours.length)],
        endTime,
      );
    }

    function handleResize() {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        build();
      });
    }

    build();

    // The section's size or its position on the page can change without a
    // window resize, e.g. when fonts load above it.
    const observer = new ResizeObserver(handleResize);
    observer.observe(container);
    observer.observe(document.body);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    if (dissolveRows || arc) {
      window.addEventListener("scroll", handleScroll, { passive: true });
    }

    return () => {
      observer.disconnect();
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      cancelAnimationFrame(expiryFrame);
      cancelAnimationFrame(resizeFrame);
      cancelAnimationFrame(scrollFrame);
      clearNarrowArcShift();
      clearEdgeFill();
      container.replaceChildren();
    };
  }, [dissolveRows, dissolveMinWidth, keepEdgeRow, mergeEdgeRow, arc]);

  return <div ref={containerRef} className="interactive-grid" aria-hidden />;
}
