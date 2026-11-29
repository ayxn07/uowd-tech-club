import { PairTeam } from "./PairTeam";

export function AiTeam() {
  return (
    <PairTeam
      id="ai-team-heading"
      heading="The AI Team"
      cardDir="/images/teams/ai/cards"
      head={{ name: "Bhargav", role: "Head of AI", slug: "bhargav", note: "trains the AI" }}
      deputy={{ name: "Sanmeet", role: "Deputy Head of AI", slug: "sanmeet", note: "prompts it all" }}
    />
  );
}
