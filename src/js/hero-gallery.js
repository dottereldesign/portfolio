const gallery = document.querySelector(".hero__gallery");

if (gallery) {
  const mark = gallery.querySelector(".hero__mark");
  const controls = gallery.querySelector(".hero__controls");
  const counter = gallery.querySelector(".hero__counter");
  const setup = gallery.querySelector(".hero__setup");
  const total = 5;
  const params = new URLSearchParams(location.search);
  const requested = Number(params.get("concept"));
  let current = Number.isInteger(requested) && requested >= 1 && requested <= total ? requested : 1;
  let equipped = params.get("view") !== "empty";

  function showConcept(updateUrl = false) {
    const number = String(current).padStart(2, "0");
    mark.src = `assets/jw-desks/${number}${equipped ? "-pc" : ""}.svg?v=screens-1`;
    mark.alt = equipped ? "Isometric desk with a PC setup between two JW logos" : "Empty isometric desk between two JW logos";
    counter.textContent = `${number} / ${String(total).padStart(2, "0")}`;
    setup.setAttribute("aria-checked", String(equipped));
    if (!updateUrl) return;

    // Keep a concept shareable without filling browser history while browsing.
    const url = new URL(location.href);
    url.searchParams.set("concept", current);
    if (equipped) url.searchParams.delete("view");
    else url.searchParams.set("view", "empty");
    history.replaceState(history.state, "", url);
  }

  function step(direction) {
    current = ((current - 1 + direction + total) % total) + 1;
    showConcept(true);
  }

  setup.addEventListener("click", () => {
    equipped = !equipped;
    showConcept(true);
  });
  controls.querySelectorAll("[data-step]").forEach(button => {
    button.addEventListener("click", () => step(Number(button.dataset.step)));
  });
  controls.addEventListener("keydown", event => {
    if (event.target === setup || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  });

  let start;
  mark.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    mark.setPointerCapture(event.pointerId);
    start = event;
  });
  mark.addEventListener("pointerup", event => {
    if (event.pointerId !== start?.pointerId) return;
    const dx = event.clientX - start.clientX;
    const dy = event.clientY - start.clientY;
    if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
  });
  mark.addEventListener("lostpointercapture", () => { start = undefined; });

  showConcept();
  controls.hidden = false;
}
