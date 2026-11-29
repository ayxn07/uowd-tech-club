import { TeamBoard, type Member } from "./TeamBoard";

// A team of three in one row, laid out like the core team's second row
// (Raheel, Sumaiya, Sanjar): each note sits above its card with the arrow
// dropping into the photo, using that card's own stroke and spot.
const BOARD = { x: 40, y: 0, w: 1610, h: 800 };

// The cards use Sumaiya's straightened frame and tape, with their own photos,
// so the art frame is measured from 0,0 at that scale. Cards are drawn 430
// board px wide (1.28 board px per art unit); the core row's arrows and notes
// are scaled by their own card's scale / 1.28 so they keep their board size.
const CARD = { x: 0, y: 0, w: 335, h: 494 };

export type TrioMember = { name: string; role: string; slug: string; note: string };

export function TrioTeam({ id, heading, cardDir, members: [left, middle, right] }: {
  id: string;
  heading: string;
  /** Public folder the card art is served from. */
  cardDir: string;
  /** Left to right, which is also the order on phones. */
  members: [TrioMember, TrioMember, TrioMember];
}) {
  const members: Member[] = [
    {
      ...left,
      slot: { x: 140, y: 100, w: 430 },
      turn: -3,
      card: CARD,
      // Raheel's: his stroke drops into the photo's top-right corner, note above it.
      arrow: { x: 226, y: -37, w: 48, h: 106, art: "raheel" },
      note: { text: left.note, x: 83, y: -57, rotate: -3 },
      noteSize: 39,
      // Sumaiya's phone placement: low enough to clear the heading above.
      phone: { arrow: { x: 4, y: -14, w: 66, h: 97, art: "rohan" }, note: { x: -19, y: -20, rotate: -6 } },
    },
    {
      ...middle,
      slot: { x: 630, y: 100, w: 430 },
      card: CARD,
      // Sumaiya's: Rohan's stroke over the photo's top-left corner, note above.
      arrow: { x: 3, y: -33, w: 55, h: 81, art: "rohan" },
      note: { text: middle.note, x: -16, y: -48, rotate: -6 },
      noteSize: 38,
      // Aaron's phone placement (it fits this frame).
      phone: { arrow: { x: 49, y: -43, w: 45, h: 110, art: "aaron" }, note: { x: 104, y: -38, rotate: -7 } },
    },
    {
      ...right,
      slot: { x: 1120, y: 85, w: 430 },
      turn: 3,
      card: CARD,
      // Sanjar's: his stroke drops into the photo's top-right corner, note to its left.
      arrow: { x: 249, y: -40, w: 69, h: 120, art: "sanjar" },
      note: { text: right.note, x: 137, y: -52, rotate: 2 },
      noteSize: 38,
    },
  ];

  return <TeamBoard id={id} heading={heading} board={BOARD} members={members} cardDir={cardDir} />;
}
