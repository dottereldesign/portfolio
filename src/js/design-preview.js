const preview = document.querySelector("[data-design-preview]");

if (preview) {
  const scenes = [...preview.querySelectorAll("[data-design-scene]")];
  const controls = preview.querySelector(".design-controls");
  const caption = controls.querySelector("[aria-live]");
  let current = 0;

  for (const button of controls.querySelectorAll("button")) {
    button.addEventListener("click", () => {
      scenes[current].setAttribute("hidden", "");
      current = (current + Number(button.dataset.step) + scenes.length) % scenes.length;
      scenes[current].removeAttribute("hidden");
      caption.textContent = `${current + 1} / ${scenes.length} · ${scenes[current].dataset.designScene}`;
    });
  }
  controls.hidden = false;
}
