import { colourFans } from "./lib/colour-fans.js";

const preview = document.querySelector("[data-design-preview]");
if (preview) {
  const canvas = preview.querySelector("[data-colour-fan]");
  const controls = preview.querySelector(".design-controls");
  const caption = controls.querySelector("[aria-live]");
  const swatches = preview.querySelectorAll(".design-fan i");
  let current = 0;

  for (const button of controls.querySelectorAll("button")) {
    button.addEventListener("click", () => {
      current = (current + Number(button.dataset.step) + colourFans.length) % colourFans.length;
      const { name, colours } = colourFans[current];
      canvas.dataset.colourFan = String(current);
      swatches.forEach((swatch, index) => swatch.style.setProperty("--swatch", colours[index]));
      caption.textContent = `${current + 1} / ${colourFans.length} · ${name}`;
      canvas.dispatchEvent(new Event("fanchange"));
    });
  }
  controls.hidden = false;
}
