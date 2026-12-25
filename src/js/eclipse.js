import { effects, playEclipse } from "./eclipse-effects.js";
import { initAssembly } from "./jw-motion.js?v=eclipse-effects-1";

function initEclipse(stage, picker) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const number = picker.querySelector(".eclipse-picker__count");
  const name = picker.querySelector(".eclipse-picker__name");
  const requested = Number(new URLSearchParams(location.search).get("eclipse"));
  let selected = effects[requested - 1] ? requested - 1 : 0;
  let assembly;
  let stopEffect;

  function label() {
    stage.dataset.eclipse = selected + 1;
    number.textContent = `${String(selected + 1).padStart(2, "0")} / ${String(effects.length).padStart(2, "0")}`;
    name.textContent = effects[selected].name;
  }

  function stop() {
    assembly?.abort();
    stopEffect?.();
    stopEffect = undefined;
  }

  async function playBoth() {
    stop();
    const playback = new AbortController();
    assembly = playback;
    // Start on the same animation frame once the JW artwork is ready.
    await initAssembly(stage, playback.signal);
    if (playback.signal.aborted || reduce.matches || stopEffect) return;
    stopEffect = playEclipse(stage, effects[selected]);
  }

  function step(direction) {
    if (reduce.matches) return;
    selected = (selected + direction + effects.length) % effects.length;
    label();
    const url = new URL(location.href);
    url.searchParams.set("eclipse", selected + 1);
    history.replaceState(history.state, "", url);
    stopEffect?.();
    stopEffect = playEclipse(stage, effects[selected]);
  }

  picker.querySelectorAll("[data-step]").forEach(button => {
    button.addEventListener("click", () => step(Number(button.dataset.step)));
  });
  picker.querySelector("[data-replay]").addEventListener("click", playBoth);
  picker.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  });

  let start;
  stage.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || reduce.matches) return;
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

  window.addEventListener("pagehide", stop);
  reduce.addEventListener("change", stop);
  label();
  picker.hidden = false;
  if (reduce.matches || (location.hash && location.hash !== "#top")) {
    stage.classList.add("is-ready");
  } else {
    playBoth();
  }
}

const stage = document.querySelector(".hero__stage");
const picker = document.querySelector(".eclipse-picker");
if (stage && picker) initEclipse(stage, picker);
