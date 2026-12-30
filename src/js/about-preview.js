import { setupCopyPicker } from "./copy-picker.js?rev=initial";

const story = document.querySelector(".story");
setupCopyPicker({
  picker: story.querySelector(".draft-picker"),
  param: "about",
  hash: "about",
  versions: [
    ["A · Faded", "a", "faded"],
    ["A · Full colour", "a", "full"],
    ["B · Faded", "b", "faded"],
    ["B · Full colour", "b", "full"],
  ],
  render([, patterns, colour]) {
    story.dataset.patterns = patterns;
    story.dataset.colour = colour;
  },
});
