import { PairTeam } from "./PairTeam";

export function EventsTeam() {
  return (
    <PairTeam
      id="events-team-heading"
      heading="The Events Team"
      cardDir="/images/teams/events/cards"
      head={{ name: "Ishan", role: "Head of Events", slug: "ishan", note: "plans the fun" }}
      deputy={{ name: "Rida", role: "Deputy Head of Events", slug: "rida", note: "makes it happen" }}
    />
  );
}
