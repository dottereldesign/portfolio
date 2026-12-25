import { createIntro } from "./jw-motion.js?v=intro-1";

const gallery = document.querySelector(".hero__gallery");

if (gallery) {
  const stage = gallery.querySelector(".hero__stage");
  const controls = gallery.querySelector(".hero__controls");
  const counter = controls.querySelector(".hero__counter");
  const name = controls.querySelector(".hero__name");
  const animations = ["Assembly", "Blueprint", "Lift off", "Orbit", "Power on"];
  const requested = Number(new URLSearchParams(location.search).get("intro"));
  let current = Number.isInteger(requested) && requested >= 1 && requested <= animations.length ? requested : 1;
  const play = createIntro(stage);

  function updateSelection() {
    counter.textContent = `${String(current).padStart(2, "0")} / ${String(animations.length).padStart(2, "0")}`;
    name.textContent = animations[current - 1];
  }

  function step(direction) {
    current = ((current - 1 + direction + animations.length) % animations.length) + 1;
    updateSelection();
    const url = new URL(location.href);
    url.searchParams.set("intro", current);
    history.replaceState(history.state, "", url);
    play(current, true);
  }

  controls.querySelectorAll("[data-step]").forEach(button => {
    button.addEventListener("click", () => step(Number(button.dataset.step)));
  });
  controls.querySelector("[data-replay]").addEventListener("click", () => play(current, true));
  controls.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  });

  let start;
  stage.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    stage.setPointerCapture(event.pointerId);
    start = event;
  });
  stage.addEventListener("pointerup", event => {
    if (event.pointerId !== start?.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  });
  stage.addEventListener("lostpointercapture", () => { start = undefined; });

  updateSelection();
  controls.hidden = false;
  play(current);
}
