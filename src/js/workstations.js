// Keep the hero, close-up and shareable URL on the same design.
export function setupScreens(stage, image, onChange) {
  const picker = document.querySelector("#hero-screen");
  const viewer = document.querySelector("#screen-viewer");
  const detail = viewer.querySelector("img");
  const title = viewer.querySelector("#screen-name");
  const original = image.getAttribute("src");
  const description = image.alt;
  const requested = new URLSearchParams(location.search).get("screen");
  if ([...picker.options].some(option => option.value === requested)) picker.value = requested;

  function show() {
    const label = picker.selectedOptions[0].text;
    const src = picker.value === "1" ? original : original.replace("03-pc.svg", `screen-${picker.value}.svg`);
    if (image.getAttribute("src") !== src) image.setAttribute("src", src);
    image.alt = label.slice(3) + " · " + description;
    title.textContent = label;
    if (viewer.open) detail.src = image.src + "#detail";
  }
  function choose() {
    show();
    const url = new URL(location.href);
    url.searchParams.delete("setup");
    url.searchParams.set("screen", picker.value);
    history.replaceState(history.state, "", url);
    onChange();
  }
  function step(by) {
    const count = picker.options.length;
    picker.selectedIndex = (picker.selectedIndex + by + count) % count;
    choose();
  }

  show();
  picker.addEventListener("change", choose);
  for (const button of document.querySelectorAll(".screen-picker [data-step], #screen-viewer [data-step]")) {
    button.addEventListener("click", () => step(Number(button.dataset.step)));
  }

  stage.querySelector(".screen-expand").addEventListener("click", () => {
    detail.src = image.src + "#detail";
    viewer.showModal();
  });
  viewer.querySelector("[autofocus]").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
  viewer.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    }
  });
  let swipe;
  detail.addEventListener("pointerdown", event => {
    if (event.isPrimary) swipe = event;
  });
  detail.addEventListener("pointercancel", () => { swipe = null; });
  detail.addEventListener("pointerup", event => {
    if (swipe?.pointerId !== event.pointerId) return;
    const dx = event.clientX - swipe.clientX;
    const dy = event.clientY - swipe.clientY;
    swipe = null;
    if (Math.abs(dx) > Math.max(36, Math.abs(dy))) step(dx < 0 ? 1 : -1);
  });
}
