import { calendarReveal } from "./lib/activity.js";

const codexActivity = document.querySelector("[data-codex-activity]");

if (codexActivity) {
  const calendar = codexActivity.querySelector("[data-codex-calendar]");
  const reveal = calendarReveal(codexActivity, calendar, "codex", 2200);
  // Final 26 weeks of the supplied profile snapshot, July through December.
  const activityRows = [
    "31134043413130001312323344",
    "41102422231110002213231134",
    "32232223232010003131244114",
    "21222412141230001222323142",
    "12432212241210003132231442",
    "10331211111210002133341430",
    "01342212131310031222134440",
  ];
  const months = [["Jul", 0], ["Aug", 4], ["Sep", 9], ["Oct", 13], ["Nov", 17], ["Dec", 22]];
  const fragment = document.createDocumentFragment();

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

  for (let column = 0; column < activityRows[0].length; column += 1) {
    activityRows.forEach((levels, row) => {
      const level = levels[column];
      const cell = document.createElement("i");
      cell.className = "codex-calendar__cell";
      cell.dataset.level = level;
      cell.style.gridColumn = String(column + 2);
      cell.style.gridRow = String(row + 2);
      cell.setAttribute("aria-hidden", "true");
      cell.title = level === "0" ? "No Codex activity" : `Codex activity level ${level} of 4`;
      fragment.appendChild(cell);
    });
  }

  months.forEach(([label, week]) => {
    const month = document.createElement("span");
    month.className = "github-calendar__month codex-calendar__month";
    month.textContent = label;
    month.style.gridColumn = String(week + 2);
    month.style.gridRow = "1";
    fragment.appendChild(month);
  });

  calendar.appendChild(fragment);
  codexActivity.classList.add("is-ready");

  reveal();
}
