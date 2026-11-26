import type { CSSProperties } from "react";
import Image from "next/image";
import { Kalam } from "next/font/google";

const kalam = Kalam({
  variable: "--font-hand",
  subsets: ["latin"],
  weight: ["400"],
});

// Everything below is measured in the reference pinboard's pixel space
// (1672px wide), so cards, arrows and notes land exactly where the design
// puts them and scale together.
// Keep BOARD.w / BOARD.h in sync with .utc-core-team-cards' aspect-ratio.
const BOARD = { x: 40, y: 250, w: 1610, h: 950 };

type Box = { x: number; y: number; w: number; h: number };

type Member = {
  name: string;
  role: string;
  slug: string;
  /** Where the card sits on the board, when not at its art's own spot. */
  slot?: { x: number; y: number; w: number };
  /** Degrees to turn the card art so it matches its slot's tilt (the art has its own tilt baked in). */
  turn?: number;
  card: Box;
  arrow: Box;
  note: { text: string; x: number; y: number; rotate: number };
  /** Note font size in the card art's units (default 38); keeps notes on shrunk cards readable. */
  noteSize?: number;
  /** The arrow and note sit below the card instead of above it. */
  noteBelow?: boolean;
};

// Card art (tape, rounded corners, photos) is cut straight from the design;
// the arrows are the design's own strokes, laid back over the same spot.
const CORE_TEAM: Member[] = [
  {
    name: "Rohan Rao",
    role: "President",
    slug: "rohan",
    card: { x: 72, y: 319, w: 427, h: 564 },
    arrow: { x: 80, y: 309, w: 69, h: 101 },
    note: { text: "runs the show", x: 48, y: 303, rotate: -6 },
  },
  {
    name: "Aaron Abraham",
    role: "Vice President",
    slug: "aaron",
    // Shown in the second slot; his art keeps its own frame and scales into it.
    slot: { x: 510, y: 326, w: 403 },
    // His art leans -3.4deg; this slot leans +2.8deg.
    turn: 6.2,
    card: { x: 942, y: 394, w: 335, h: 457 },
    arrow: { x: 991, y: 351, w: 45, h: 110 },
    note: { text: "keeps it moving", x: 1046, y: 356, rotate: -7 },
  },
  {
    name: "Raheel Ahmed",
    role: "Deputy President",
    slug: "raheel",
    // Top of the right-hand pair; his art keeps its own frame and scales into it.
    slot: { x: 975, y: 305, w: 262 },
    // His art leans +2.8deg; this slot leans -3.4deg.
    turn: -6.2,
    card: { x: 510, y: 326, w: 403, h: 550 },
    arrow: { x: 778, y: 282, w: 57, h: 126 },
    // Larger font (moved left to end at the same spot) so the note keeps its size on the smaller card.
    note: { text: "right hand", x: 562, y: 296, rotate: -3 },
    noteSize: 48,
  },
  {
    name: "Sanjar Ghazanfar",
    role: "Coordinator",
    slug: "sanjar",
    slot: { x: 1335, y: 310, w: 262 },
    card: { x: 1289, y: 395, w: 334, h: 461 },
    arrow: { x: 1534, y: 356, w: 68, h: 118 },
    note: { text: "gets it done", x: 1371, y: 344, rotate: 2 },
    noteSize: 48,
  },
  {
    name: "Sumaiya Irfan",
    role: "Secretary",
    slug: "sumaiya",
    // Below and between Raheel and Sanjar. Built on Sanjar's frame and tape
    // (straightened); the arrow is Rohan's stroke flipped to point up at her.
    card: { x: 1160, y: 685, w: 255, h: 376 },
    // The note sits under the card (inside its width, so phones don't clip it)
    // and the arrow rises from its first word, like Rohan's in reverse.
    arrow: { x: 1175, y: 1045, w: 60, h: 88 },
    note: { text: "has it in writing", x: 1165, y: 1180, rotate: -3 },
    noteBelow: true,
  },
];

// Part of the card and arrow filenames. next/image caches optimized images by URL (for
// hours, and in the dev server's memory), so bump this and rename the files
// whenever the card art changes, or the old art keeps being served.
const CARD_ART_VERSION = "v4";

const pct = (value: number, of: number) => `${(value / of) * 100}%`;

export function CoreTeam() {
  return (
    <div className={`utc-core-team ${kalam.variable}`}>
      <h2 id="core-team-heading" className="utc-core-team-heading">
        The Core Team
      </h2>
      <ul className="utc-core-team-cards">
        {CORE_TEAM.map(({ name, role, slug, card, slot = card, turn = 0, arrow, note, noteSize = 38, noteBelow }) => (
          <li
            key={slug}
            className={`utc-core-team-member${noteBelow ? " utc-core-team-member--note-below" : ""}`}
            style={
              {
                "--card-left": pct(slot.x - BOARD.x, BOARD.w),
                "--card-top": pct(slot.y - BOARD.y, BOARD.h),
                "--card-width": pct(slot.w, BOARD.w),
                "--card-turn": `${turn}deg`,
                "--note-size": noteSize,
              } as CSSProperties
            }
          >
            <div className="utc-core-team-card">
              <Image
                src={`/images/teams/core/cards/${slug}-${CARD_ART_VERSION}.png`}
                alt={`${name}, ${role}`}
                width={card.w * 2}
                height={card.h * 2}
                sizes="(max-width: 700px) 80vw, 27vw"
              />
              <svg
                className="utc-core-team-note"
                viewBox={`${card.x} ${card.y} ${card.w} ${card.h}`}
                aria-hidden="true"
              >
                <image
                  href={`/images/teams/core/arrows/${slug}-${CARD_ART_VERSION}.png`}
                  x={arrow.x}
                  y={arrow.y}
                  width={arrow.w}
                  height={arrow.h}
                />
                <text x={note.x} y={note.y} transform={`rotate(${note.rotate} ${note.x} ${note.y})`}>
                  {note.text}
                </text>
              </svg>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
