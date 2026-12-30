import { setupCopyPicker } from "./copy-picker.js";

const section = document.querySelector("#about-diploma");
const picker = section.querySelector(".draft-picker");
const wording = section.querySelector(".story__wording");
const versions = [
  [
    "The switch",
    "Classes came first",
    "For my certificate, I’d fitted study around work. For my Diploma in Web Development and Design at Ara, I did it the other way round.",
    "I left construction and took a full-time job as a support worker, choosing shifts around my classes. I finished the year with the Top Student Award and the Top Project Award.",
  ],
  [
    "Shift work",
    "Some pretty odd hours",
    "My class timetable at Ara decided which shifts I could take as a support worker. Some of them were at pretty odd hours, but I could still work full-time.",
    "In 2022 I completed my Diploma in Web Development and Design and won both the Top Student Award and the Top Project Award.",
  ],
  [
    "Awards first",
    "Top marks at Ara",
    "I won the Top Student Award and the Top Project Award in 2022, the year I completed my Diploma in Web Development and Design.",
    "I’d left the road crew to study full-time at Ara. I still worked a full week, this time as a support worker on shifts that fitted around classes.",
  ],
  [
    "Leaving the crew",
    "Off the tools",
    "By the time I got my certificate, I knew I wanted to keep studying. I left civil construction and enrolled in the Diploma in Web Development and Design at Ara.",
    "I took on full-time support work and fitted my shifts around classes. That year I won the Top Student Award and the Top Project Award.",
  ],
  [
    "Confidence",
    "Someone in my corner",
    "I met someone through support work who helped me believe in myself. I was working full-time then, fitting shifts around my Diploma in Web Development and Design at Ara.",
    "That was the year I won the Top Student Award and the Top Project Award.",
  ],
  [
    "In brief",
    "My diploma year",
    "In 2022 I completed my Diploma in Web Development and Design at Ara while working full-time as a support worker.",
    "I won both the Top Student Award and the Top Project Award.",
  ],
  [
    "The project",
    "The project prize",
    "The project I built for my Diploma in Web Development and Design won Ara’s Top Project Award. My grades earned me the Top Student Award too.",
    "I was also working full-time as a support worker. I learnt a fair bit about resilience from the people I met on those shifts.",
  ],
  [
    "Both full-time",
    "A full timetable",
    "I was a full-time student at Ara and a full-time support worker. That meant taking shifts at some unusual hours so I could get to class.",
    "I came away with a Diploma in Web Development and Design, the Top Student Award and the Top Project Award.",
  ],
  [
    "Reefton",
    "From Reefton to Ara",
    "I started out pulling a PC apart in a motel room in Reefton. By 2022, I’d left construction and was studying for a Diploma in Web Development and Design at Ara.",
    "I worked full-time in support while I studied. At the end of the year, I took home the Top Student Award and the Top Project Award.",
  ],
  [
    "What came next",
    "I kept studying",
    "I finished my Diploma in Web Development and Design at Ara with the Top Student Award and the Top Project Award.",
    "I’d worked full-time as a support worker throughout the diploma. I kept that up until the final year of my Bachelor of ICT.",
  ],
];

// Only the selected draft is visible and labelled. The others reserve space.
const drafts = versions.map(([label, ...lines]) => {
  const draft = document.createElement("div");
  draft.inert = true;
  lines.forEach((line, index) => {
    const element = document.createElement(index === 0 ? "h3" : "p");
    element.textContent = line;
    draft.append(element);
  });
  return [label, draft];
});
wording.replaceChildren(...drafts.map(([, draft]) => draft));
let active;
setupCopyPicker({
  picker,
  param: "diploma",
  hash: section.id,
  versions: drafts,
  render([, draft]) {
    if (active) {
      active.inert = true;
      active.firstElementChild.removeAttribute("id");
    }
    active = draft;
    active.firstElementChild.id = "diploma-title";
    active.inert = false;
  },
});
wording.setAttribute("aria-live", "polite");
wording.setAttribute("aria-atomic", "true");

const [previous, next] = picker.querySelectorAll("button");
let start;
wording.addEventListener("pointerdown", event => {
  if (event.pointerType !== "touch" || !event.isPrimary) return;
  start = event;
  wording.setPointerCapture(event.pointerId);
});
wording.addEventListener("pointercancel", () => { start = null; });
wording.addEventListener("pointerup", event => {
  if (event.pointerId !== start?.pointerId) return;
  const dx = event.clientX - start.clientX;
  const dy = event.clientY - start.clientY;
  start = null;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) (dx < 0 ? next : previous).click();
});
