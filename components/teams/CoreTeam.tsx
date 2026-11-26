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
// puts them and scale together. The board's aspect ratio comes from here too.
// Two rows: the President and Vice President, then (about a screen further
// down) the Deputy President, Secretary and Coordinator.
const BOARD = { x: 40, y: 250, w: 1610, h: 1620 };

type Box = { x: number; y: number; w: number; h: number };
type Note = { text: string; x: number; y: number; rotate: number };
type Arrow = Box & {
  /** Slug of the card whose arrow stroke to use (defaults to this card's own). */
  art?: string;
  /** Mirror the stroke left to right. */
  flip?: boolean;
};

type Member = {
  name: string;
  role: string;
  slug: string;
  /** Where the card sits on the board; its art keeps its own frame and scales into it. */
  slot: { x: number; y: number; w: number };
  /**
   * Board area the arrow and note are laid out in, when the card has grown
   * past it (defaults to the slot): keeps them exactly where they were.
   */
  noteFrame?: { x: number; y: number; w: number };
  /** Degrees to turn the card art so it matches its slot's tilt (the art has its own tilt baked in). */
  turn?: number;
  /** The card art's own frame; the arrow and note are measured in it. */
  card: Box;
  arrow: Arrow;
  note: Note;
  /** Board note font size in the card art's units (default 38). Phones use one size for all. */
  noteSize?: number;
  /**
   * Arrow and note on phones, when they differ from the board: there the
   * cards stack full width, so a note hanging off the outer side would run
   * off screen.
   */
  phone?: { arrow: Arrow; note: Omit<Note, "text"> };
};

// Card art (tape, rounded corners, photos) is cut straight from the design;
// the arrows are the design's own strokes, laid back over the same spot.
// Listed left to right, top row first, which is also the order on phones.
const CORE_TEAM: Member[] = [
  {
    name: "Rohan Rao",
    role: "President",
    slug: "rohan",
    // Grown 25% into the gap between the two cards: left edge and top stay put.
    slot: { x: 267, y: 319, w: 534 },
    noteFrame: { x: 267, y: 319, w: 427 },
    card: { x: 72, y: 319, w: 427, h: 564 },
    // Outer (left) side. The arrow mirrors Aaron's (his stroke, flipped, same
    // size): it starts under the "w" of "show" and drops into the photo's
    // top-left corner.
    arrow: { x: 94, y: 288, w: 54, h: 132, art: "aaron", flip: true },
    // Same on-screen size as Aaron's note (his art is drawn at 403/335 = 1.2x):
    // 38 * 1.2 = 46.
    note: { text: "runs the show", x: -174, y: 303, rotate: -6 },
    noteSize: 46,
    phone: { arrow: { x: 80, y: 309, w: 69, h: 101 }, note: { x: 48, y: 303, rotate: -6 } },
  },
  {
    name: "Aaron Abraham",
    role: "Vice President",
    slug: "aaron",
    // Grown 25% into the gap between the two cards: right edge and top stay put.
    slot: { x: 908, y: 326, w: 504 },
    noteFrame: { x: 1009, y: 326, w: 403 },
    // His art leans -3.4deg; this slot leans +2.8deg.
    turn: 6.2,
    card: { x: 942, y: 394, w: 335, h: 457 },
    // Outer (right) side: the arrow drops into the photo's top-right corner
    // and the note runs on from its tail.
    arrow: { x: 1199, y: 351, w: 45, h: 110 },
    note: { text: "keeps it moving", x: 1254, y: 356, rotate: -7 },
    phone: { arrow: { x: 991, y: 351, w: 45, h: 110 }, note: { x: 1046, y: 356, rotate: -7 } },
  },
  {
    name: "Raheel Ahmed",
    role: "Deputy President",
    slug: "raheel",
    slot: { x: 111, y: 1253, w: 436 },
    // His art leans +2.8deg; this slot leans -3.4deg.
    turn: -6.2,
    card: { x: 510, y: 326, w: 403, h: 550 },
    arrow: { x: 778, y: 282, w: 57, h: 126 },
    // Same size and height on the board as Sanjar's note (his art is drawn
    // at 1.3x, Raheel's at 1.08x, so 38 * 1.3 / 1.08 = 46).
    note: { text: "right hand", x: 608, y: 258, rotate: -3 },
    noteSize: 46,
    phone: { arrow: { x: 778, y: 282, w: 57, h: 126 }, note: { x: 608, y: 296, rotate: -3 } },
  },
  {
    name: "Sumaiya Irfan",
    role: "Secretary",
    slug: "sumaiya",
    slot: { x: 667, y: 1254, w: 358 },
    // Her art (Sanjar's frame and tape, straightened, with her photo) has no
    // spot in the design, so its frame is measured from 0,0 at Sanjar's scale;
    // that keeps her note the same size as everyone else's on phones.
    card: { x: 0, y: 0, w: 335, h: 494 },
    // Rohan's stroke, placed on her card the way it sits on his.
    arrow: { x: 4, y: -39, w: 66, h: 97, art: "rohan" },
    // Same size and height on the board as Sanjar's note (38 * 1.3 / 1.07 = 46);
    // the arrow rises with it.
    note: { text: "has it in writing", x: -19, y: -58, rotate: -6 },
    noteSize: 46,
    phone: { arrow: { x: 4, y: -14, w: 66, h: 97, art: "rohan" }, note: { x: -19, y: -20, rotate: -6 } },
  },
  {
    name: "Sanjar Ghazanfar",
    role: "Coordinator",
    slug: "sanjar",
    slot: { x: 1145, y: 1236, w: 434 },
    card: { x: 1289, y: 395, w: 334, h: 461 },
    arrow: { x: 1534, y: 356, w: 68, h: 118 },
    note: { text: "gets it done", x: 1424, y: 344, rotate: 2 },
  },
];

// Part of the card and arrow filenames. next/image caches optimized images by URL (for
// hours, and in the dev server's memory), so bump this and rename the files
// whenever the card art changes, or the old art keeps being served.
const CARD_ART_VERSION = "v4";

const pct = (value: number, of: number) => `${(value / of) * 100}%`;

function NoteMarks({ slug, arrow, note, text, className }: {
  slug: string; arrow: Arrow; note: Omit<Note, "text">; text: string; className?: string;
}) {
  return (
    <g className={className}>
      <image
        href={`/images/teams/core/arrows/${arrow.art ?? slug}-${CARD_ART_VERSION}.png`}
        x={arrow.x}
        y={arrow.y}
        width={arrow.w}
        height={arrow.h}
        transform={arrow.flip ? `matrix(-1 0 0 1 ${2 * arrow.x + arrow.w} 0)` : undefined}
      />
      <text x={note.x} y={note.y} transform={`rotate(${note.rotate} ${note.x} ${note.y})`}>
        {text}
      </text>
    </g>
  );
}

export function CoreTeam() {
  return (
    <div className={`utc-core-team ${kalam.variable}`}>
      <h2 id="core-team-heading" className="utc-core-team-heading">
        The Core Team
      </h2>
      <ul className="utc-core-team-cards" style={{ "--board-aspect": `${BOARD.w} / ${BOARD.h}` } as CSSProperties}>
        {CORE_TEAM.map(({ name, role, slug, slot, noteFrame = slot, turn = 0, card, arrow, note, noteSize = 38, phone }) => (
          <li
            key={slug}
            className="utc-core-team-member"
            style={
              {
                "--card-left": pct(slot.x - BOARD.x, BOARD.w),
                "--card-top": pct(slot.y - BOARD.y, BOARD.h),
                "--card-width": pct(slot.w, BOARD.w),
                // The note layer, relative to the card (the art keeps its aspect ratio).
                "--note-left": pct(noteFrame.x - slot.x, slot.w),
                "--note-top": pct(noteFrame.y - slot.y, (slot.w * card.h) / card.w),
                "--note-scale": pct(noteFrame.w, slot.w),
                "--note-size": `${noteSize}px`,
                "--card-turn": `${turn}deg`,
              } as CSSProperties
            }
          >
            <div className="utc-core-team-card">
              <Image
                src={`/images/teams/core/cards/${slug}-${CARD_ART_VERSION}.png`}
                alt={`${name}, ${role}`}
                width={card.w * 2}
                height={card.h * 2}
                sizes="(max-width: 700px) 80vw, 35vw"
              />
              <svg
                className="utc-core-team-note"
                viewBox={`${card.x} ${card.y} ${card.w} ${card.h}`}
                aria-hidden="true"
              >
                <NoteMarks
                  slug={slug}
                  arrow={arrow}
                  note={note}
                  text={note.text}
                  className={phone ? "utc-core-team-note-board" : undefined}
                />
                {phone && (
                  <NoteMarks
                    slug={slug}
                    arrow={phone.arrow}
                    note={phone.note}
                    text={note.text}
                    className="utc-core-team-note-phone"
                  />
                )}
              </svg>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
