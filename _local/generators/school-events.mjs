// Two school stories. Each card, illustration and moving prop has its own plane.
import {
  part, at, front, top, path, line, rect, disc, repeat,
  paper, shell, silver, trim, steel, graphite, ink, blue, cyan, yellow
} from "./story-iso.mjs";
import { handset, nav, flat, upright, move, panel, recess, label } from "./capstone-art.mjs";

function goal() {
  const net = rect(0, 0, 44, 23, 0, shell) +
    repeat(7, i => line(`M${5.5 * (i + 1)} 0v23`, trim, .6)) +
    repeat(3, i => line(`M0 ${5.75 * (i + 1)}h44`, trim, .6));
  const posts = "M0 24V0H44V24";
  return part("goal",
    upright(33, 178, 50, net) +
    front(77, 168, 27, rect(0, 0, 10, 23, 0, silver) +
      repeat(3, i => line(`M0 ${5.75 * (i + 1)}h10`, steel, .55)) + line("M5 0v23", steel, .55)) +
    top(33, 168, 50, rect(0, 0, 44, 10, 0, paper) +
      repeat(7, i => line(`M${5.5 * (i + 1)} 0v10`, trim, .6)) + line("M0 5h44", trim, .6)) +
    upright(33, 168, 50, line(posts, ink, 3.7) + line(posts, paper, 2.2)));
}

function sportsDay() {
  const turf = panel("pitch", 8, 82, 94, 101, 27,
    rect(6, 15, 82, 80, 0, "none", paper, 1.35) +
    line("M17 15V40H77V15M33 15V25H61V15M6 78H88", paper, 1.3) +
    disc(47, 78, 13, "none", paper, 1.3) + disc(47, 78, 1.45, paper, "none") +
    line("M37 40Q47 54 57 40", paper, 1.4) + disc(47, 34, 1.4, paper, "none") +
    disc(64, 58, 9.5, blue, "none"), cyan);
  const flag = part("corner-flag", at(14, 168, 27,
    line("M0 0V-34", ink, 2.5) + line("M0 0V-34", paper, 1.15) +
    path("M0-33L-20-29L0-21Z", yellow) + disc(0, -34, 1.6, paper)));
  const ball = part("football", at(64, 125, 55,
    line("M-10 14L-23 24M-1 19L-9 25M-16 8L-22 13", paper, 1.75) +
    disc(0, 0, 15, paper, ink, 1) +
    path("M-4-6L3-7L6 0L0 5L-6 1Z M-13-7L-10-7L-8-11L-8-12.5Q-11-11-13-7Z M6-13.5L8-9L12-8L13-7Q11-11 6-13.5Z M15 0L10 3L10 8H12Q15 5 15 0Z M-2 14.8L-5 11L-10 10L-10 11Q-6 14.5-2 14.8Z M-15-1L-12 3L-14 5Z", graphite) +
    line("M-4-6L-10-7L-12 3L-6 1M3-7L8-9M6 0L10 3M0 5L-5 11M-8-11Q-1-14 6-13.5M12-8L15 0M10 8L2 14L-2 14.8M-10 10L-14 5", graphite, .65)));
  const event = panel("upcoming", 8, 39, 94, 36, 19,
    rect(5, 5, 25, 26, 3, paper) + path("M5 13V8Q5 5 8 5H27Q30 5 30 8V13Z", yellow) +
    line("M11 3V8M24 3V8", ink, 1.8) + label(17.5, 27, "14", 13, ink, "middle") +
    label(35, 13, "Upcoming Events", 6.8) + label(35, 26, "Sports Day", 10.2));
  return move(12, 178, handset() + nav() + recess(39, 36) + recess(82, 101) +
    turf + flag + goal() + ball + event);
}

function schoolPhoto() {
  const windows = repeat(7, i => move(15 + i * 9.5, 22,
    rect(0, 0, 5, 9, .5, paper) + line("M0 4H5M2.5 0V9", ink, .45)));
  return rect(0, 0, 84, 37, 2, cyan) + disc(70, 7, 4.5, yellow) +
    line("M5 10H17M10 7H23M49 8H58", paper, 1.6) +
    path("M0 28L14 18L33 29L58 15L84 23V34Q84 37 81 37H3Q0 37 0 34Z", blue) +
    rect(11, 18, 62, 17, 0, shell) +
    path("M9 19L15 12H69L75 19Z", graphite) + windows +
    path("M31 35V17L42 7L53 17V35Z", paper) +
    path("M28 18L42 5L56 18L54 20L42 9L30 20Z", yellow) +
    disc(42, 16.5, 3.7, paper) + line("M42 14V16.5L44 17.5") +
    rect(37.5, 23, 9, 12, 0, blue) + line("M42 23V35", paper, .55) +
    path("M34 35H50L53 37H31Z", silver) +
    repeat(2, i => move(8 + 68 * i, 33, path("M0-15L-4-8H-2L-6-2H6L2-8H4Z", yellow) + line("M0-4V2", ink, 1)));
}

function newsletter() {
  const paperStack = panel("pages", 8, 43, 94, 132, 21,
    rect(4, 4, 86, 37, 4, shell, trim) + line("M9 13H64M9 21H48", steel, 2) +
    rect(73, 10, 12, 13, 2, blue) + line("M76 15L79 18L82 15", paper, 1.15));
  // The open edition sits above two more issues in the school's publication feed.
  const copies = part("back-issues", repeat(2, i => upright(8, 141 - i * 6, 80,
    rect(0, 0, 94, 59, 2, i ? shell : silver) + line("M72 5H89", steel, 1.6))));
  const frontPage = part("masthead", upright(8, 129, 80,
    path("M0 59V2Q0 0 2 0H84L94 10V59Z", paper) +
    path("M84 0V10H94Z", yellow) +
    label(5, 11, "Latest Newsletter", 9.1) + line("M5 15H89", blue, 1.8) +
    move(5, 19, schoolPhoto())));
  const story = part("article", flat(8, 129, 21,
    path("M0 0H94V81Q94 86 89 86H5Q0 86 0 81Z", paper) +
    label(5, 14, "Merrin School", 11) + line("M5 20H89", silver) +
    repeat(2, i => move(6 + i * 44, 27, line("M0 0H26", ink, 2.5) +
      repeat(5, j => line(`M0 ${7 + j * 5}h${j === 4 ? 23 : 36}`, steel, 1.45)))) +
    line("M5 62H89", silver) + rect(27, 67, 40, 13, 6, blue) +
    label(47, 76, "Read more", 6.5, paper, "middle")));
  return move(12, 178, handset() + nav() + recess(43, 132) + paperStack + copies + frontPage + story);
}

export const schoolEvents = [
  ["Sports day", "A miniature football pitch and a Sports Day event card rise above the school app.", sportsDay()],
  ["Newsletter", "A school newsletter unfolds above the phone with an illustration of the school and its clock tower.", newsletter()],
];
