const EXECUTIVES = [
  { name: "Valliammai Palaniappan", role: "Senior Programming Executive" },
  { name: "Muhsina Fathima", role: "Programming Executive" },
  { name: "Arwin Saji", role: "Programming Executive" },
  { name: "Abbas Murtaza", role: "Programming Executive" },
  { name: "Tanvi Mehta", role: "Programming Executive" },
  { name: "Mark Thimotee", role: "Programming Executive" },
  { name: "Navnisha Konath", role: "Programming Executive" },
  { name: "Sai Tenneti", role: "Programming Executive" },
];

/** A plain white strip between the team boards, holding the executives' names. */
export function TeamsExecutives() {
  return (
    <section className="section-light utc-teams-executives" aria-labelledby="executives-heading">
      <div className="utc-teams-executives-inner">
        <h2 id="executives-heading" className="utc-teams-executives-heading">
          The executives.
        </h2>
        <ol className="utc-teams-executives-list">
          {EXECUTIVES.map(({ name, role }, index) => (
            <li key={name}>
              <span className="utc-teams-executives-number">
                {String(index + 1).padStart(2, "0")} / {role}
              </span>
              <span className="utc-teams-executives-name">{name}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
