const gallery = document.querySelector(".hero__gallery");

if (gallery) {
  const mark = gallery.querySelector(".hero__mark");
  const controls = gallery.querySelector(".hero__controls");
  const counter = gallery.querySelector(".hero__counter");
  const total = 20;
  const requested = Number(new URLSearchParams(location.search).get("concept"));
  let current = Number.isInteger(requested) && requested >= 1 && requested <= total ? requested : 1;

  function showConcept() {
    const number = String(current).padStart(2, "0");
    mark.src = `assets/jw-concepts/${number}.svg`;
    counter.textContent = `${number} / ${total}`;
  }

  function step(direction) {
    current = ((current - 1 + direction + total) % total) + 1;
    showConcept();

    // Keep a concept shareable without filling browser history while browsing.
    const url = new URL(location.href);
    url.searchParams.set("concept", current);
    history.replaceState(history.state, "", url);
  }

  controls.querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => step(Number(button.dataset.step)));
  });
  controls.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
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
