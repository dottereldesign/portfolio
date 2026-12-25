// Keep the original newest-first stagger, but only start animations that are
// due shortly. A full year of delayed CSS animations can otherwise occupy
// hundreds of compositor layers as soon as the card enters the viewport.
export function calendarReveal(panel, calendar, name, duration) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  panel.classList.add("is-reveal-active");
  let cells = [];
  let step = 0;
  let timer;
  let hasStarted = false;

  function finish() {
    clearTimeout(timer);
    if (hasStarted && cells.length) {
      cells.at(-1).removeEventListener("animationend", finish);
      performance.mark(`jw:${name}:end`);
    }
    for (const cell of cells) {
      cell.classList.remove("is-reveal-ready", "is-revealing");
      cell.style.removeProperty("--batch-offset");
    }
    cells = [];
  }

  function start() {
    if (!cells.length || hasStarted) return;
    hasStarted = true;
    performance.mark(`jw:${name}:start`);
    const started = performance.now();
    let next = 0;
    function batch() {
      const elapsed = performance.now() - started;
      while (next < cells.length && next * step <= elapsed + 120) {
        const cell = cells[next];
        cell.style.setProperty("--batch-offset", `${elapsed}ms`);
        cell.classList.add("is-revealing");
        next += 1;
      }
      if (next < cells.length) timer = setTimeout(batch, 90);
    }
    cells.at(-1).addEventListener("animationend", finish, { once: true });
    batch();
  }

  reduced.addEventListener("change", finish);

  return (firstDayOffset = 0) => {
    finish();
    // A refresh rolling over to a new day must not replay a visible calendar.
    if (hasStarted || reduced.matches) return;
    calendar.querySelectorAll("i").forEach((cell, index) => {
      const level = Number(cell.dataset.level);
      if (!level) return;
      const seed = index + firstDayOffset + level;
      cell.classList.add("is-reveal-ready");
      cell.style.setProperty("--reveal-x", `${((seed * 7) % 5 - 2) * 0.12}rem`);
      cell.style.setProperty("--reveal-y", `${((seed * 11) % 5 - 2) * 0.08}rem`);
      cell.style.setProperty("--reveal-rotation", `${((seed * 13) % 7 - 3) * 4}deg`);
      cells.push(cell);
    });
    step = duration / Math.max(cells.length - 1, 1);
    cells.reverse().forEach((cell, index) => {
      cell.style.setProperty("--reveal-delay", `${index * step}ms`);
    });
    start();
  };
}
