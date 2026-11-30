// The >_UTC command mark without the wordmark. Coordinates are measured from
// the 1254px logo PNG, so the viewBox is in that image's pixel space.
export const UTC_MARK_VIEWBOX = { x: 67, y: 373, width: 1120, height: 448 } as const;

// Each piece's outline and its bounding box ([x, y, width, height]), so the
// startup intro can animate the pieces as separate elements.
export const UTC_MARK_PIECES = [
  { points: "67,488 250,598 250,650 67,760 67,683 165,624 67,566", box: [67, 488, 183, 272] },
  { points: "183,760 322,760 322,821 183,821", box: [183, 760, 139, 61] },
  { points: "322,489 416,489 416,694 533,694 533,489 634,489 634,775 387,775 322,720", box: [322, 489, 312, 286] },
  { points: "433,373 996,373 996,451 780,451 780,821 674,821 674,451 433,451", box: [433, 373, 563, 448] },
  { points: "825,489 1187,489 1187,571 931,571 931,697 1187,697 1187,781 825,781", box: [825, 489, 362, 292] },
] as const;

export function UtcMark({ className }: { className?: string }) {
  const { x, y, width, height } = UTC_MARK_VIEWBOX;
  return (
    <svg
      viewBox={`${x} ${y} ${width} ${height}`}
      className={className}
      fill="currentColor"
      aria-hidden
    >
      {UTC_MARK_PIECES.map((piece) => <polygon key={piece.points} points={piece.points} />)}
    </svg>
  );
}

// The mark's chevron on its own, used as the nav pointer.
export function UtcChevron({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 183 272"
      className={className}
      fill="currentColor"
      aria-hidden
    >
      <polygon points="0,0 183,110 183,162 0,272 0,195 98,136 0,78" />
    </svg>
  );
}
