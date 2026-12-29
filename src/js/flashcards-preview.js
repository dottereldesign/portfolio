import { setupCopyPicker } from "./copy-picker.js";

const copy = document.querySelector("#about-flashcards .story__copy");
const picker = copy.querySelector(".draft-picker");
const wording = copy.querySelector(".story__wording");
const versions = [
  [
    "On the job",
    "Flashcards on the job",
    "I did some of my first ICT study at the top of Lewis Pass. I was working 70-hour weeks up there, building roads, kerbs and channels.",
    "At night, back in my motel room in Reefton, I’d make flashcards. The next day I’d run through the answers in my head as I worked.",
  ],
  [
    "After hours",
    "After knock-off",
    "After a shift building roads on Lewis Pass, I’d head back to my motel in Reefton and pull a computer apart.",
    "I was studying for my ICT certificate. Once I had the PC back together, I’d make flashcards so I could keep studying on the job.",
  ],
  [
    "In brief",
    "A 70-hour week",
    "I started my ICT certificate while working 70-hour weeks building roads, kerbs and channels on Lewis Pass.",
    "I made flashcards at night in Reefton and tested myself on the job.",
  ],
  [
    "Before the web",
    "Before I built websites",
    "I used to build roads, kerbs and channels. I was working at the top of Lewis Pass when I started studying ICT.",
    "Fitting a course around a 70-hour week took a bit of working out. I ended up making flashcards at the motel and going over them on site.",
  ],
  [
    "From memory",
    "The back of the card",
    "I’d be working on a kerb up on Lewis Pass, trying to remember what I’d written on the back of a flashcard.",
    "I’d made it the night before at my motel in Reefton. It was one way to fit my ICT course around a 70-hour week.",
  ],
  [
    "The routine",
    "Reefton to Lewis Pass",
    "At night in Reefton, I’d write out flashcards for my ICT course. Back up on Lewis Pass the next day, I’d see how much I could remember.",
    "We were doing 70-hour weeks building roads, kerbs and channels at the time.",
  ],
  [
    "Hands-on",
    "Taking a PC apart",
    "For the practical side of my ICT course, I’d take a tower PC apart in my Reefton motel room and put it back together.",
    "For the theory, I made flashcards. I was doing 70-hour weeks on a road crew at Lewis Pass, so I’d revise while I worked.",
  ],
  [
    "Looking back",
    "My first IT qualification",
    "I earned my IT certificate in 2021. A fair bit of the revision happened on a stretch of road at the top of Lewis Pass.",
    "We were putting in kerbs and channels. As I worked, I’d quiz myself on the flashcards I’d made back at the motel.",
  ],
  [
    "Finding time",
    "Studying around a shift",
    "Seventy hours a week on a road crew didn’t leave much time for my ICT course. So I split the study up.",
    "In Reefton I’d practise taking a PC apart and putting it back together. On Lewis Pass I’d go over the flashcards I’d made the night before.",
  ],
  [
    "Next step",
    "Leaving construction",
    "I started studying ICT while building roads on Lewis Pass. I’d make flashcards after work in Reefton and quiz myself on the job the next day.",
    "Once I’d earned my certificate, I left construction to study web development and design full-time.",
  ],
];

// Stack the drafts for layout, exposing only the selected one to assistive tech.
const template = wording.firstElementChild;
const drafts = versions.map(([label, ...lines]) => {
  const draft = template.cloneNode(true);
  draft.firstElementChild.removeAttribute("id");
  draft.inert = true;
  lines.forEach((line, index) => draft.children[index].textContent = line);
  return [label, draft];
});
wording.replaceChildren(...drafts.map(([, draft]) => draft));
let active;
setupCopyPicker({
  picker,
  param: "flashcards",
  hash: "about-flashcards",
  versions: drafts,
  render([, draft]) {
    if (active) {
      active.inert = true;
      active.firstElementChild.removeAttribute("id");
    }
    active = draft;
    active.firstElementChild.id = "flashcards-title";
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
