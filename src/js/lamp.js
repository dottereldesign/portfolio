import { applyTheme } from "./theme.js?v=lamp-1";
import { getNextTheme } from "./lib/theme-state.js";

const toggle = () => applyTheme(getNextTheme(document.documentElement.dataset.theme));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function attachSwitch(stage, rig) {
  const button = stage.querySelector("[data-lamp-pull]");
  const swing = stage.querySelector("[data-swing]");
  const cord = stage.querySelector("#lamp-cord");
  const grip = stage.querySelector("[data-grip]");
  let drag, frame, pulling = false;
  let dragTarget;
  const rest = 24, travel = 11;
  let length = rest, angle = 0;

  function pose(extension, tilt) {
    length = extension;
    angle = tilt;
    swing.setAttribute("transform", `rotate(${angle})`);
    cord.setAttribute("d", `M0 0V${length}`);
    grip.setAttribute("transform", `translate(0 ${length})`);
  }

  function reset() {
    cancelAnimationFrame(frame);
    pulling = false;
    drag = null;
    dragTarget = undefined;
    rig.style.removeProperty("--contact");
    pose(rest, 0);
  }

  button.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !event.isPrimary || pulling) return;
    dragTarget = undefined;
    if (!["1", "2", "9"].includes(rig.dataset.lamp)) return;
    cancelAnimationFrame(frame);
    button.setPointerCapture(event.pointerId);
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      scale: rig.querySelector("svg").viewBox.baseVal.width / rig.clientWidth,
      start: Number(document.documentElement.dataset.theme === "dark"),
    };
  });
  button.addEventListener("pointermove", event => {
    if (drag?.id !== event.pointerId) return;
    const side = (event.clientX - drag.x) * drag.scale;
    if (rig.dataset.lamp !== "1") {
      // Small movements are taps. A deliberate drag can return to its
      // original position without accidentally toggling the theme.
      if (dragTarget === undefined && Math.abs(event.clientX - drag.x) < 4) return;
      const span = rig.dataset.lamp === "2" ? 16 : 23;
      const contact = Math.min(1, Math.max(0, drag.start + side / span));
      dragTarget = contact >= .5 ? "dark" : "light";
      rig.style.setProperty("--contact", contact);
      return;
    }
    if (reduced.matches) return;
    const down = Math.max(0, (event.clientY - drag.y) * drag.scale);
    pose(rest + travel * (1 - Math.exp(-down / 12)), -22 * Math.tanh(side / 18));
  });
  button.addEventListener("pointercancel", reset);
  button.addEventListener("pointerup", () => {
    drag = null;
    rig.style.removeProperty("--contact");
  });

  // Native click covers taps, captured drags, Enter and Space. Switch at
  // the bottom of the tug, then let the chain retract and swing independently.
  button.addEventListener("click", event => {
    if (pulling) return;
    cancelAnimationFrame(frame);
    if (event.detail && dragTarget) {
      applyTheme(dragTarget);
      dragTarget = undefined;
      return;
    }
    if (rig.dataset.lamp !== "1" || reduced.matches) return toggle();
    pulling = true;
    const start = performance.now();
    const from = length;
    const tilt = angle;
    const distance = rest + travel - from;
    const pullTime = Math.max(35, distance * 13);
    function tick(now) {
      const elapsed = Math.max(0, now - start);
      if (elapsed < pullTime) {
        const p = elapsed / pullTime;
        const ease = p * p * (3 - 2 * p);
        pose(from + distance * ease, tilt - 3 * ease);
      } else {
        if (pulling) {
          pulling = false;
          toggle();
        }
        const t = (elapsed - pullTime) / 1000;
        if (t > 1.1 || reduced.matches) return pose(rest, 0);
        const rebound = travel * Math.exp(-15 * t) * (Math.cos(23 * t) + 0.65 * Math.sin(23 * t));
        const sway = Math.exp(-4.6 * t) * ((tilt - 3) * Math.cos(17 * t) - 12 * Math.sin(17 * t));
        pose(rest + rebound, sway);
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  });
  return reset;
}

export function setupLamp(stage) {
  const rig = stage.querySelector(".lamp-rig");
  const resetSwitch = attachSwitch(stage, rig);
  const button = rig.querySelector("button");
  const controls = document.querySelector(".light-picker");
  const picker = controls.querySelector("select");
  const hint = controls.querySelector("#lamp-hint");
  const image = stage.querySelector(".hero__mark");
  const source = image.getAttribute("src");
  const requested = new URLSearchParams(location.search).get("light");
  if ([...picker.options].some(option => option.value === requested)) picker.value = requested;

  // The standalone SVG uses :target. During the intro the same layers are
  // inline, so update those directly without restarting the PC animation.
  function selectLight(svg) {
    const id = `lamp-${picker.value}`;
    for (const layer of svg.querySelectorAll(".lamp-design")) {
      layer.setAttribute("display", layer.id === id ? "inline" : "none");
    }
  }

  function update() {
    resetSwitch();
    const option = picker.selectedOptions[0];
    const { x, y, hint: action } = option.dataset;
    // The artwork and the interactive overlay share the same SVG viewBox.
    const box = rig.querySelector("svg").viewBox.baseVal;
    rig.dataset.lamp = option.value;
    button.style.left = (88 + Number(x) - box.x) / box.width * 100 + "%";
    button.style.top = (299.88 + Number(y) - box.y) / box.height * 100 + "%";
    button.title = action + " to switch themes";
    button.setAttribute("aria-label", option.text + " lamp. " + action + " to toggle dark mode");
    hint.textContent = action;
    const src = picker.value === "1" ? source : `${source}#lamp-${picker.value}`;
    if (image.getAttribute("src") !== src) image.setAttribute("src", src);
    selectLight(stage);
  }

  function preview() {
    update();
    const url = new URL(location.href);
    url.searchParams.set("light", picker.value);
    history.replaceState(history.state, "", url);
    if (document.documentElement.dataset.theme === "light") applyTheme("dark");
  }

  update();
  picker.addEventListener("change", preview);
  for (const button of controls.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => {
      const count = picker.options.length;
      picker.selectedIndex = (picker.selectedIndex + Number(button.dataset.step) + count) % count;
      preview();
    });
  }
  return selectLight;
}
