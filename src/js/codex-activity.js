import { calendarReveal } from "./lib/activity.js";

const codexActivity = document.querySelector("[data-codex-activity]");

if (codexActivity) {
  const calendar = codexActivity.querySelector("[data-codex-calendar]");
  const reveal = calendarReveal(codexActivity, calendar, "codex", 2200);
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

  reveal();
}
