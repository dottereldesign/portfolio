import { initAssembly } from "./jw-motion.js?v=mobile-1";

const gallery = document.querySelector(".hero__content");

if (gallery) {
  const stage = gallery.querySelector(".hero__stage");
  const controls = gallery.querySelector(".hero__controls");
  const counter = controls.querySelector(".hero__counter");
  const name = controls.querySelector(".hero__name");
  const layouts = ["Centre stage", "Poster", "Drafting board", "Eclipse", "Split type"];
  const requested = Number(new URLSearchParams(location.search).get("layout"));
  let current = Number.isInteger(requested) && requested >= 1 && requested <= layouts.length ? requested : 1;

  function updateSelection() {
    gallery.dataset.layout = current;
    counter.textContent = `${String(current).padStart(2, "0")} / ${String(layouts.length).padStart(2, "0")}`;
    name.textContent = layouts[current - 1];
  }

  function step(direction) {
    current = ((current - 1 + direction + layouts.length) % layouts.length) + 1;
    updateSelection();
    const url = new URL(location.href);
    url.searchParams.delete("intro");
    url.searchParams.set("layout", current);
    history.replaceState(history.state, "", url);
  }

  controls.querySelectorAll("[data-step]").forEach(button => {
    button.addEventListener("click", () => step(Number(button.dataset.step)));
  });
  controls.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  });

  let start;
  gallery.addEventListener("pointerdown", event => {
    if (!controls.offsetWidth || !event.isPrimary || event.button !== 0 || event.target.closest("button")) return;
    gallery.setPointerCapture(event.pointerId);
    start = event;
  });
  gallery.addEventListener("pointerup", event => {
    if (event.pointerId !== start?.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  });
  gallery.addEventListener("lostpointercapture", () => { start = undefined; });

  updateSelection();
  controls.hidden = false;
  initAssembly(stage);
}
