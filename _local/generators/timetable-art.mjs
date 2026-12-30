// On call. Dimensions are in page space, with the week split across the spine.
import {
  g, part, at, side, front, top, box, path, line, rect, disc, repeat,
  paper, silver, trim, alloy, steel, ink, yellow, orange, pink, blue, ivory, dark
} from "./story-iso.mjs";

const days = "MTWTFSS";
const pageX = day => day < 4 ? 9 + 21 * day : 114 + 21 * (day - 4);
const schedule = [
  // Day, starting row, duration in rows, fill
  [0, 0, 3, yellow], [0, 3, 3, blue],
  [1, 1, 3, pink],   [1, 4, 2, orange],
  [2, 0, 2, orange], [2, 2, 4, yellow],
  [3, 0, 3, blue],   [3, 4, 2, yellow],
  [4, 0, 4, pink],   [4, 4, 2, orange],
  [5, 0, 5, yellow],
  [6, 1, 5, blue],
];

function page(start, count) {
  const labels = repeat(count, i => g(`translate(${(i + .5) * 21} 7) scale(1 -1)`,
    `<text font-family="Arial,sans-serif" font-size="8" font-weight="700" text-anchor="middle" y="2.6" fill="${ink}" stroke="none">${days[i + start]}</text>`));
  const grid = repeat(count + 1, i => line(`M${i * 21} 0v-66`, alloy, .55)) +
    repeat(7, i => line(`M0 ${-11 * i}h${count * 21}`, alloy, .55));
  return top(pageX(start), 76, 12, grid + labels);
}

// Attach each tab to its own page seam, with only the two outer corners rounded.
function pageTab(index, fill) {
  const y = 17 + index * 26;
  const z = 6.25 + index * 2.25;
  const tab = "M0 0H14Q16 0 16 2V13Q16 15 14 15H0Z";
  return front(188, 0, z, line("M2 0H97", steel, .45)) +
    top(188, y, z - .6, path(tab, ink)) + top(188, y, z, path(tab, fill));
}

function diary() {
  const cover = box(-3, -3, 0, 194, 105, 5, dark, 5) +
    box(0, 0, 5, 102, 99, 7, ivory, 2) + box(104, 0, 5, 84, 99, 7, ivory, 2) +
    side(0, 0, 6, line("M3 2H99M4 4H96M107 2H185M108 4H182", trim, .5));
  const hole = g("scale(1 .64)", disc(0, 0, 2.8, ink, ink, .9));
  const ring = "M0 0C0-14 12-6 12 7";
  const bindings = repeat(6, i => at(97, 8 + i * 16, 12, hole + g("translate(12 6.93)", hole) +
    line(ring, ink, 3.35) + line(ring, silver, 2)));
  const tabs = [orange, yellow, pink].map((fill, i) => pageTab(i, fill)).join("");
  return part("diary", cover) + part("week", page(0, 4) + page(4, 3)) +
    part("rings", bindings) + part("tabs", tabs);
}

// Translate the outer group vertically. Transforming inside the projection
// would make the blocks slide diagonally along the page instead of falling.
function event([day, slot, span, fill], i) {
  const height = span * 11 - 3;
  const block = rect(0, 0, 18, height, 1.8, fill, ink, .55) +
    line(`M2.5 ${height - 3.5}h9.45`, fill === blue ? paper : ink, 1.05);
  const projected = top(pageX(day) + 1.5, 77.5 - (slot + span) * 11, 12, block);
  return `<g class="event" style="--delay:${740 + i * 110}ms">${projected}</g>`;
}

// Clip only the blank left corner. The extra space above the page is for the drops.
export const timetable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -58 342 308" fill="none" stroke="${ink}" stroke-width=".78" stroke-linejoin="round" stroke-linecap="round">
<title>A weekly planner filled with classes and support shifts</title>
<view id="timetable" viewBox="0 -58 342 308"/>
<view id="timetable-still" viewBox="0 -58 342 308"/>
<style>
@media (prefers-reduced-motion:no-preference) {
  #timetable:target ~ .planner { animation: slide 740ms cubic-bezier(.29,.46,.24,1) both }
  #timetable:target ~ .planner .event { animation: land 480ms var(--delay) both }
  @keyframes slide {
    from { transform: translateX(-344px) }
    to { transform: translateX(0) }
  }
  @keyframes land {
    0% { opacity: 0; transform: translateY(-78px); animation-timing-function: ease-in }
    25% { opacity: 1 }
    60% { transform: translateY(0); animation-timing-function: ease-out }
    76% { transform: translateY(-7px); animation-timing-function: ease-in }
    91% { transform: translateY(0); animation-timing-function: ease-out }
    96% { transform: translateY(-1px) }
    100% { transform: translateY(0) }
  }
}
</style>
<g class="planner">
<g transform="translate(-24 101) scale(1.2)">
${diary()}${schedule.map(event).join("\n")}
</g>
</g>
</svg>
`;
