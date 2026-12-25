const codexActivity = document.querySelector("[data-codex-activity]");

if (codexActivity) {
  const calendar = codexActivity.querySelector("[data-codex-calendar]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Weekly colour levels sampled from the January–December profile snapshot.
  const activityRows = [
    "1111011111013112111221222231134043413130001312323344",
    "0101010101113111111214232241102422231110002213231134",
    "0101110111112111121434242232232223232010003131244114",
    "0101000011211111111234211121222412141230001222323142",
    "0100101010111111111232131212432212241210003132231442",
    "0000101011111131121221112210331211111210002133341430",
    "0111111011122131122140111101342212131310031222134440",
  ];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const monthWeeks = [0, 4, 8, 13, 17, 22, 26, 30, 35, 39, 43, 48];
  const cells = [];
  for (let column = 0; column < activityRows[0].length; column += 1) {
    activityRows.forEach((levels, row) => {
      cells.push({ column, level: Number(levels[column]), row });
    });
  }

  const activeCellCount = cells.filter(({ level }) => level > 0).length;
  const revealStep = 2200 / Math.max(activeCellCount - 1, 1);
  const fragment = document.createDocumentFragment();
  let activeCellIndex = 0;

  calendar.style.setProperty("--week-count", String(activityRows[0].length));

  [
    ["Mon", 1],
    ["Wed", 3],
    ["Fri", 5],
  ].forEach(([label, day]) => {
    const element = document.createElement("span");
    element.className = "github-calendar__day codex-calendar__day";
    element.textContent = label;
    element.style.gridColumn = "1";
    element.style.gridRow = String(day + 2);
    fragment.appendChild(element);
  });

  cells.forEach(({ column, level, row }) => {
    const cell = document.createElement("i");
    const position = (column * 7) + row;
    cell.className = "codex-calendar__cell";
    cell.dataset.level = String(level);
    cell.style.gridColumn = String(column + 2);
    cell.style.gridRow = String(row + 2);
    cell.setAttribute("aria-hidden", "true");
    cell.title = level === 0 ? "No Codex activity" : `Codex activity level ${level} of 4`;

    if (level > 0 && !prefersReducedMotion) {
      const revealOrder = activeCellCount - activeCellIndex - 1;
      const scatterSeed = position + level;
      cell.classList.add("is-reveal-ready");
      cell.style.setProperty("--reveal-delay", `${revealOrder * revealStep}ms`);
      cell.style.setProperty("--reveal-x", `${((scatterSeed * 7) % 5 - 2) * 0.12}rem`);
      cell.style.setProperty("--reveal-y", `${((scatterSeed * 11) % 5 - 2) * 0.08}rem`);
      cell.style.setProperty("--reveal-rotation", `${((scatterSeed * 13) % 7 - 3) * 4}deg`);
      activeCellIndex += 1;
    }

    fragment.appendChild(cell);
  });

  months.forEach((label, index) => {
    const week = monthWeeks[index];
    const month = document.createElement("span");
    month.className = "github-calendar__month codex-calendar__month";
    month.textContent = label;
    month.style.gridColumn = String(week + 2);
    month.style.gridRow = "1";
    fragment.appendChild(month);
  });

  calendar.appendChild(fragment);
  codexActivity.classList.add("is-ready");

  calendar.addEventListener("animationend", (event) => {
    if (event.animationName !== "codex-calendar-cell-reveal") return;
    event.target.classList.remove("is-reveal-ready");
  });

  const reveal = () => codexActivity.classList.add("is-reveal-active");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      reveal();
      revealObserver.disconnect();
    }, { rootMargin: "0px 0px -12% 0px" });
    revealObserver.observe(codexActivity);
  } else {
    reveal();
  }
}
