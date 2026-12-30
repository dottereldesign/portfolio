import { setupCopyPicker } from "./copy-picker.js";

const section = document.querySelector("#connect");
const styles = document.createElement("link");
styles.rel = "stylesheet";
styles.href = new URL("../styles/social-preview.css", import.meta.url);
styles.onload = () => setupCopyPicker({
  picker: section.querySelector(".draft-picker"),
  param: "social",
  hash: "connect",
  versions: [
    ["Dot paper", "dots"],
    ["Colour fields", "fields"],
    ["Crop marks", "crop"],
    ["Fine hatch", "hatch"],
    ["Orbit", "orbit"],
    ["Grid", "grid"],
    ["Pin lines", "pins"],
    ["Isometric", "iso"],
    ["Scale", "scale"],
    ["Ink", "ink"],
  ],
  render([, backdrop]) {
    section.dataset.backdrop = backdrop;
  },
});
document.head.append(styles);
