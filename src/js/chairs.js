const chairs = ["Mesh", "Shell", "Executive", "Studio", "High-back"];
const number = value => String(value).padStart(2, "0");

function initChairs(stage, picker) {
  const chair = stage.querySelector("[data-chair]");
  const sprite = chair.getAttribute("href").split("#")[0];
  const count = picker.querySelector(".chair-picker__count");
  const name = picker.querySelector(".chair-picker__name");
  const requested = Number(new URLSearchParams(location.search).get("chair")) - 1;
  let current = chairs[requested] ? requested : 0;

  function showChair() {
    chair.setAttribute("href", `${sprite}#chair-${current + 1}`);
    count.textContent = `${number(current + 1)} / ${number(chairs.length)}`;
    name.textContent = chairs[current];
  }

  function step(direction) {
    current = (current + direction + chairs.length) % chairs.length;
    showChair();
    const url = new URL(location.href);
    url.searchParams.set("chair", current + 1);
    history.replaceState(history.state, "", url);
  }

  picker.querySelectorAll("[data-step]").forEach(button => {
    button.addEventListener("click", () => step(Number(button.dataset.step)));
  });
  picker.addEventListener("keydown", event => {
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

  showChair();
  picker.hidden = false;
}

const stage = document.querySelector(".hero__stage");
const picker = document.querySelector(".chair-picker");
if (stage && picker) initChairs(stage, picker);
