import { setupCopyPicker } from "./copy-picker.js";

const section = document.querySelector("#about-degree");
const picker = section.querySelector(".draft-picker");
const wording = section.querySelector(".story__wording");
const versions = [
  ["Asked back", ...Array.from(wording.children, element => element.textContent)],
  [
    "The last year",
    "My last year at Ara",
    "For most of my Bachelor of ICT, I was still planning shifts around classes. That changed in my final year, when I started a six-month internship at Hail.",
    "I spent that time building a mobile app prototype. As it turned out, I was also getting to know the people I’d be working with after graduation.",
  ],
  [
    "Six months",
    "Six months at Hail",
    "I spent six months of my Bachelor of ICT at Hail. My job as an intern was to work out how we could build a mobile app for schools.",
    "I tried out a few frameworks, settled on React Native with Expo and built a prototype. After graduation, I joined Hail’s technical support team.",
  ],
  [
    "Lewis Pass",
    "From Lewis Pass to Hail",
    "I started out making flashcards in a motel in Reefton. By the final year of my Bachelor of ICT at Ara, I was building a mobile app prototype at Hail.",
    "I went there for a six-month internship. After I graduated, they asked me back.",
  ],
  [
    "School apps",
    "What schools were using",
    "In the final year of my Bachelor of ICT at Ara, I spent six months at Hail looking at school apps. I wanted to know what was already out there.",
    "I compared apps from around the world, showed the team where I’d spotted gaps and built a working prototype for Hail.",
  ],
  [
    "Graduation",
    "Class of 2025",
    "I graduated from Ara in 2025 with a Bachelor of ICT, specialising in software development.",
    "When Hail offered me a job in technical support, I already knew the team. I’d spent six months with them as an intern, building a prototype for their mobile app.",
  ],
  [
    "Back at Hail",
    "Back at Hail",
    "When I joined Hail’s technical support team after graduation, I’d already spent six months there working on something quite different.",
    "As part of my Bachelor of ICT at Ara, I’d researched school apps and built a prototype for Hail. Now I was helping schools with their websites.",
  ],
  [
    "Staying on",
    "I stayed on at Ara",
    "After the diploma I enrolled in the Bachelor of Information and Communication Technologies at Ara. I chose software development and kept working full-time as a support worker.",
    "In my final year I took on a six-month internship at Hail. That’s where I ended up working after I graduated.",
  ],
  [
    "The prototype",
    "An app to try out",
    "In the final year of my Bachelor of ICT, I spent six months at Hail turning an idea for a school app into something the team could try out.",
    "I built the prototype in React Native and talked the team through what I’d found. They invited me back after I graduated.",
  ],
  [
    "Web development",
    "The job I’d wanted",
    "I kept working in support until the final year of my Bachelor of ICT at Ara. Then I spent six months at Hail as an intern, building a mobile app prototype.",
    "I joined Hail’s technical support team after graduation. By September I had the job I’d been aiming for, building websites for schools in New Zealand and Australia.",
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
