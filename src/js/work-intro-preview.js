import { setupCopyPicker } from "./copy-picker.js";

const heading = document.querySelector(".work-heading");
const note = heading.querySelector(".work-heading__note");

setupCopyPicker({
  picker: heading.querySelector(".draft-picker"),
  param: "work",
  hash: "work",
  versions: [
    ["Job titles", note.textContent],
    ["By the numbers", "One app. Six sites. Have a look."],
    ["Personal", "Some for clients. Some for me."],
    ["Favourites", "A few things I’m proud of."],
    ["Process", "From first sketches to live sites."],
    ["Recent", "What I’ve been building lately."],
    ["Range", "From schools to the studio."],
    ["Invitation", "Pick a project to explore."],
    ["After hours", "On the clock and after hours."],
    ["Straightforward", "Client work and side projects."],
  ],
  render([, text]) {
    note.textContent = text;
  },
});
note.setAttribute("aria-live", "polite");
