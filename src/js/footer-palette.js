const palette = document.querySelector(".site-footer__palette");

if (palette) {
  const status = palette.querySelector('[role="status"]');
  let reset;

  async function copyColour(hex) {
    clearTimeout(reset);
    status.textContent = "";
    try {
      await navigator.clipboard.writeText(hex);
      status.textContent = `Copied ${hex}`;
      reset = setTimeout(() => { status.textContent = ""; }, 1800);
    } catch {
      // Keep the code selectable if the browser blocks clipboard access.
      status.textContent = "Copy manually ";
      const code = document.createElement("span");
      code.textContent = hex;
      status.append(code);
    }
  }

  for (const row of palette.querySelectorAll("[data-colours]")) {
    for (const hex of row.dataset.colours.split(" ")) {
      const button = document.createElement("button");
      button.type = "button";
      button.title = `Copy ${hex}`;
      button.setAttribute("aria-label", button.title);
      button.style.setProperty("--swatch", hex);
      button.addEventListener("click", () => copyColour(hex));
      row.append(button);
    }
  }
}
