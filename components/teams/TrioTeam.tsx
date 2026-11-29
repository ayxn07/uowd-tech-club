import { SECOND_ROW } from "./CoreTeam";
import { TeamBoard, withNote, type Member } from "./TeamBoard";

// A team of three, laid out exactly like the core team's second row (Raheel,
// Sumaiya, Sanjar): same card slots, sizes, tilts, spacing, arrows and notes.
// The spots are in the core board's coordinates, so this board is the band of
// it that holds that row, from just above its notes to the core board's bottom.
const BOARD = { x: 40, y: 1100, w: 1610, h: 770 };

// Card art for the left and right cards is built on Raheel's and Sanjar's
// frames, the middle one on Sumaiya's, so each fits its spot as theirs do.
// Bump when this board's art changes (see CARD_ART_VERSION in TeamBoard.tsx).
const CARD_VERSION = "v6";

export type TrioMember = { name: string; role: string; slug: string; note: string };

/** Three members in the core second row's spots (core board coordinates), left to right. */
export const placeTrio = (members: [TrioMember, TrioMember, TrioMember]): Member[] =>
  members.map(({ note, ...who }, i) => ({ ...who, ...withNote(SECOND_ROW[i], note) }));

export function TrioTeam({ id, heading, cardDir, cardVersion = CARD_VERSION, members }: {
  id: string;
  heading: string;
  /** Public folder the card art is served from. */
  cardDir: string;
  /** Card art filename version for this board (defaults to the Media Team's). */
  cardVersion?: string;
  /** Left to right, which is also the order on phones. */
  members: [TrioMember, TrioMember, TrioMember];
}) {
  return (
    <TeamBoard id={id} heading={heading} board={BOARD} members={placeTrio(members)} cardDir={cardDir} cardVersion={cardVersion} />
  );
}
