// Sizes each chapter logo to its copy block: from the top of the heading to
// the rule under the last highlight. The copy decides the row height, so the
// card keeps the size it had before. CSS caps the logo's width, so a wide logo
// still can't squeeze the copy column. Cards without copy keep their CSS size.
export function matchHistoryLogoHeight(deck: HTMLElement) {
  const cards = Array.from(deck.querySelectorAll<HTMLElement>(".utc-history-card"));
  const pairs = cards.flatMap((card) => {
    const copy = card.querySelector<HTMLElement>(".utc-history-card-copy");
    return copy?.querySelector("h2") ? [{ card, copy }] : [];
  });
  if (!pairs.length) return () => {};

  const observer = new ResizeObserver(() => {
    for (const { card, copy } of pairs) {
      const height = copy.offsetHeight;
      if (height > 0) card.style.setProperty("--history-logo-height", `${height}px`);
      else card.style.removeProperty("--history-logo-height");
    }
  });
  pairs.forEach(({ copy }) => observer.observe(copy));

  return () => {
    observer.disconnect();
    pairs.forEach(({ card }) => card.style.removeProperty("--history-logo-height"));
  };
}
