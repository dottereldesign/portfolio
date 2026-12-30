import { setupCopyPicker } from "./copy-picker.js";

const section = document.querySelector("#about-degree");
const picker = section.querySelector(".draft-picker");
const wording = section.querySelector(".story__wording");
const versions = [
  ["Asked back", ...Array.from(wording.children, element => element.textContent)],
  [
    "The last year",
    "My last year at Ara",
    "I specialised in software development for my Bachelor of ICT at Ara. In my final year, I took on a six-month capstone project with Hail.",
    "I was building a mobile app prototype for the people I’d end up working with after graduation.",
  ],
  [
    "Six months",
    "Six months at Hail",
    "I spent six months at Hail working out how to build a mobile app for schools. It was my capstone project for the final year of my Bachelor of ICT.",
    "I compared a few frameworks, settled on React Native with Expo and built a working prototype.",
  ],
  [
    "The brief",
    "My capstone at Hail",
    "For the final year of my Bachelor of ICT at Ara, I took on a capstone project at Hail. The brief was to explore what a mobile app for schools could look like.",
    "I started by looking at what schools overseas were using. By the end, I had a prototype the team could try for themselves.",
  ],
  [
    "School apps",
    "What schools were using",
    "For my final-year capstone at Hail, I compared school apps from around the world. I wanted to see which features kept coming up and what was missing.",
    "I used what I’d learnt to build a prototype for Hail’s own app. That project wrapped up my Bachelor of ICT at Ara.",
  ],
  [
    "Graduation",
    "Class of 2025",
    "I graduated from Ara in 2025 with a Bachelor of ICT, specialising in software development. For my final-year capstone, I built a mobile app prototype at Hail.",
    "When they offered me a job in technical support, I already knew the team. We’d spent six months working together.",
  ],
  [
    "Back at Hail",
    "Back at Hail",
    "The first time I joined Hail, I was in the final year of my Bachelor of ICT at Ara. I spent six months there building a mobile app prototype for my capstone project.",
    "The second time, I’d graduated and Hail had offered me a job helping schools with their websites.",
  ],
  [
    "The build",
    "A working prototype",
    "The last project of my Bachelor of ICT at Ara was my first with the team at Hail.",
    "For my final-year capstone, I spent six months researching school apps and building a working prototype in React Native and Expo.",
  ],
  [
    "The team",
    "What I showed the team",
    "In the final year of my Bachelor of ICT, I did my capstone at Hail. I had six months to research school apps and build a prototype.",
    "I walked the team through what I’d found when I compared the apps. That research helped shape Hail’s plans for their own app.",
  ],
  [
    "In brief",
    "A project and a job offer",
    "I finished my Bachelor of ICT at Ara with a six-month capstone at Hail. My final-year project was a working prototype for their mobile app.",
    "After graduation, Hail offered me a job in technical support.",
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
  param: "degree",
  hash: section.id,
  versions: drafts,
  render([, draft]) {
    if (active) {
      active.inert = true;
      active.firstElementChild.removeAttribute("id");
    }
    active = draft;
    active.firstElementChild.id = "degree-title";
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
