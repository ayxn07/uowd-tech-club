import { InteractiveGrid } from "@/components/InteractiveGrid";

// Placeholders until the executives' names arrive; replace each in place.
const EXECUTIVES = [
  "Member One",
  "Member Two",
  "Member Three",
  "Member Four",
  "Member Five",
  "Member Six",
  "Member Seven",
  "Member Eight",
];

/** A white band with the light grid between the team boards, holding the executives' names. */
export function TeamsExecutives() {
  return (
    <section className="section-light utc-teams-executives" aria-labelledby="executives-heading">
      <InteractiveGrid />
      <div className="utc-teams-executives-inner">
        <h2 id="executives-heading" className="utc-teams-executives-heading">
          The executives.
        </h2>
        <ol className="utc-teams-executives-list">
          {EXECUTIVES.map((name, index) => (
            <li key={index}>
              <span className="utc-teams-executives-number">
                {String(index + 1).padStart(2, "0")} / Executive
              </span>
              <span className="utc-teams-executives-name">{name}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
