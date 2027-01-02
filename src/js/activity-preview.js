import { setupCopyPicker } from "./copy-picker.js";

const grid = document.querySelector(".contribution-activity-grid");
const github = grid.querySelector(".github-activity__panel");
const codex = grid.querySelector(".codex-activity__panel");

// Use the same five inks as the footer swatches. The theme sets the
// direction of each scale, so switching themes keeps the selected pair.
const gold = "#f7b526", orange = "#ff8348", pink = "#d360c5", blue = "#2975f4", sky = "#0fbceb";

function setColours(panel, [start, end = start]) {
  panel.style.setProperty("--start", start);
  panel.style.setProperty("--end", end);
}

setupCopyPicker({
  picker: grid.querySelector(".draft-picker"),
  param: "activity",
  hash: "activity",
  versions: [
    ["Daylight", "paper", [gold, orange], [sky, blue]],
    ["Colour fields", "tint", [pink], [blue]],
    ["Highlighter", "peaks", [gold], [sky]],
    ["Blueprint", "rule", [sky, blue], [sky, blue]],
    ["Sunset", "wash", [gold, pink], [pink, blue]],
    ["Spectrum", "spectrum", [orange], [blue]],
    ["Newsprint", "print", [sky], [orange]],
    ["Overprint", "ink", [blue], [orange]],
    ["Ice pop", "tabs", [sky, pink], [gold, orange]],
    ["Punch", "solid", [gold], [sky]],
  ],
  render([, finish, left, right]) {
    grid.dataset.finish = finish;
    setColours(github, left);
    setColours(codex, right);
  },
});
