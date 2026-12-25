const screens = [
  "16-Bit Classic",
  "8-Bit Pocket",
  "Starlight",
  "Fern Floor",
  "Stride",
  "Moonlit",
  "Roost",
  "8-Bit Forager",
  "Alpine",
  "32-Bit Chestnut",
  "Amber",
  "Southern Cross",
  "Moss",
  "Cinnamon",
  "Kōwhai",
  "Rockpool",
  "Speckled",
  "First Steps",
  "Night Rain",
  "Aurora",
];

const number = value => String(value).padStart(2, "0");

function initScreens(stage, picker, preview) {
  const image = stage.querySelector(".hero__mark");
  const art = preview.querySelector(".screen-preview__art");
  const enlarged = art.querySelector("use");
  const workstation = image.getAttribute("src").split("#")[0];
  const gallery = enlarged.getAttribute("href").split("#")[0];
  const requested = Number(new URLSearchParams(location.search).get("screen")) - 1;
  let current = screens[requested] ? requested : 0;

  function showScreen() {
    const id = current + 1;
    const fragment = `#screen-${id}`;
    stage.dataset.screen = String(id);
    image.setAttribute("src", workstation + fragment);
    stage.dispatchEvent(new Event("screenchange"));
    enlarged.setAttribute("href", gallery + fragment);
    for (const panel of [picker, preview]) {
      panel.querySelector("[data-count]").textContent = `${number(id)} / ${number(screens.length)}`;
      panel.querySelector("[data-name]").textContent = screens[current];
    }
  }

  function step(direction) {
    current = (current + direction + screens.length) % screens.length;
    showScreen();
    const url = new URL(location.href);
    url.searchParams.set("screen", current + 1);
    history.replaceState(history.state, "", url);
  }

  for (const panel of [picker, preview]) {
    panel.querySelectorAll("[data-step]").forEach(button => {
      button.addEventListener("click", () => step(Number(button.dataset.step)));
    });
    panel.addEventListener("keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    });
  }

  for (const surface of [stage, art]) {
    let start;
    surface.addEventListener("pointerdown", event => {
      if (!event.isPrimary || event.button !== 0) return;
      surface.setPointerCapture(event.pointerId);
      start = event;
    });
    // Claim horizontal swipes so a browser fling won't swallow the next tap.
    surface.addEventListener("touchmove", event => {
      if (!start || !event.cancelable || event.touches.length !== 1) return;
      const touch = event.touches[0];
      if (Math.abs(touch.clientX - start.clientX) > Math.abs(touch.clientY - start.clientY)) {
        event.preventDefault();
      }
    }, { passive: false });
    surface.addEventListener("pointerup", event => {
      if (event.pointerId !== start?.pointerId) return;
      const dx = event.clientX - start.clientX;
      const dy = event.clientY - start.clientY;
      if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    });
    surface.addEventListener("lostpointercapture", () => { start = undefined; });
  }

  picker.querySelector(".screen-picker__zoom").addEventListener("click", () => preview.showModal());
  preview.querySelector(".screen-preview__close").addEventListener("click", () => preview.close());
  preview.addEventListener("click", event => {
    if (event.target === preview) preview.close();
  });

  showScreen();
  picker.hidden = false;
}

const stage = document.querySelector(".hero__stage");
const picker = document.querySelector(".screen-picker");
const preview = document.querySelector(".screen-preview");
if (stage && picker && preview) initScreens(stage, picker, preview);
