import { animateDesigner } from "./designer-motion.js";
import { setupRolePicker } from "./role-picker.js";
import { createPixels } from "./role-pixels.js";

const title = document.querySelector(".hero__title");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const pick = (items) => items[Math.floor(Math.random() * items.length)];

// Each scramble resolves to the same typeset word. Only the overlays change.
function scramble(element, variant) {
  const text = element.textContent;
  const last = text.length - 1;
  const alphabet = variant === 1 ? "01" : variant === 6 ? "0123456789ABCDEF" : glyphs;
  const order = [3, 7, 0, 6, 4, 8, 1, 5, 2];
  const letters = [...text].map((char, i) => {
    const letter = document.createElement("span");
    letter.className = "scramble-character";
    if (char === "l") letter.classList.add("scramble-narrow");
    if (char === "r") letter.classList.add("scramble-short");
    letter.textContent = char;
    letter.dataset.random = pick(alphabet);
    const distance = Math.abs(last / 2 - i);
    const lock = [
      10 + Math.floor(Math.random() * 33), // Original scramble
      8 + 3 * i,                          // Binary
      9 + 6 * distance,                   // Centre
      6 + 4 * i,                          // Cursor
      35 - 6 * distance,                  // Pairs
      9 + 3 * (last - i),                 // Reverse
      10 + 5 * Math.floor(i / 2),         // Hex
      15 + 3 * order[i],                  // Columns
      10 + 3 * order[i],                  // Shuffle
      14 + (i % 2) * 15,                  // Pulse
    ][variant];
    return { letter, lock };
  });
  element.replaceChildren(...letters.map(({ letter }) => letter));
  const entrance = element.animate(
    [{ opacity: 0, transform: "translateY(.16em)" }, { opacity: 1, transform: "translateY(0)" }],
    { duration: 340, easing: "cubic-bezier(.16,1,.3,1)" },
  );
  performance.mark("jw:scramble:start");
  let previous = -1;
  let complete = false;

  function stop() {
    if (complete) return;
    complete = true;
    entrance.cancel();
    element.textContent = text;
    performance.mark("jw:scramble:end");
  }

  function draw(ms) {
    const tick = Math.floor(ms / 42);
    if (complete || tick === previous) return;
    previous = tick;
    const pending = letters.filter(({ letter, lock }) => {
      if (tick < lock) return true;
      if (letter.hasAttribute("data-random")) {
        delete letter.dataset.random;
        delete letter.dataset.cursor;
      }
      return false;
    });
    if (!pending.length) {
      stop();
      return true;
    }
    if (variant === 0) {
      pick(pending).letter.dataset.random = pick(alphabet);
      return;
    }
    pending.forEach(({ letter, lock }, i) => {
      const remaining = lock - tick;
      switch (variant) {
        case 3: // Cursor, with a short trail of code ahead of it
          letter.toggleAttribute("data-cursor", i === 0);
          letter.dataset.random = i > 0 && i <= 2 ? pick(glyphs) : "";
          break;
        case 6:
          if (tick % 2 === 0) letter.dataset.random = pick(alphabet);
          break;
        case 7:
          letter.style.setProperty("--glyph-offset", -Math.min(25, remaining * 3) + "%");
          letter.dataset.random = remaining > 12 ? "" : pick(alphabet);
          break;
        case 8:
          letter.dataset.random = text[(i + Math.floor(tick / 2)) % text.length];
          break;
        case 9:
          if (tick % 6 === 0) letter.dataset.random = pick(alphabet);
          break;
        default:
          if ((i + tick) % 3 === 0 || remaining < 4) letter.dataset.random = pick(alphabet);
      }
    });
  }
  return { draw, stop };
}

function setupTitles() {
  const designer = title.querySelector("[data-designer]");
  const developer = title.querySelector("[data-scramble]");
  const engineer = title.querySelector("[data-pixels]");
  let stop;
  let selected;

  async function play(choices) {
    stop?.();
    selected = choices;
    const index = choices.designer;
    designer.style.fontWeight = [220, 270, 180, 245, 205, 185, 290, 230, 195, 260][index];
    designer.style.letterSpacing = [.006, -.025, .015, -.01, .01, -.02, -.03, .004, -.01, -.018][index] + "em";
    if (reduced.matches) {
      title.classList.add("is-ready");
      return;
    }

    // Reserve the full height, but start each role only when its predecessor
    // has finished. The duration depends on the selected motion and glyph order.
    developer.style.visibility = engineer.style.visibility = "hidden";
    let frame, pixels, design, code;
    function finish() {
      cancelAnimationFrame(frame);
      design?.stop();
      code?.stop();
      pixels?.stop();
      developer.style.visibility = engineer.style.visibility = "";
      stop = null;
    }
    stop = finish;
    // Wait for the same Inter face we are going to sample, including on a cold load.
    const style = getComputedStyle(engineer);
    await document.fonts.load(style.fontWeight + " " + style.fontSize + " " + style.fontFamily, engineer.textContent)
      .catch(() => {}); // The browser's fallback font can be sampled too.
    if (stop !== finish) return;
    title.classList.add("is-ready");
    design = animateDesigner(designer, index);
    await design.finished;
    if (stop !== finish) return;

    developer.style.visibility = "";
    code = scramble(developer, choices.developer);
    let start = performance.now();
    function resolveCode(now) {
      if (!code.draw(now - start)) {
        frame = requestAnimationFrame(resolveCode);
        return;
      }
      engineer.style.visibility = "";
      // Privacy settings can block canvas reads. In that case keep the real text.
      try {
        pixels = createPixels(engineer, choices.engineer);
      } catch (error) {
        engineer.querySelector("canvas")?.remove();
        console.warn("AI Engineer pixels unavailable", error);
      }
      if (!pixels) return finish();
      start = now;
      frame = requestAnimationFrame(assemblePixels);
    }
    function assemblePixels(now) {
      const progress = (now - start) / 1800;
      if (progress >= 1) return finish();
      pixels.draw(progress);
      frame = requestAnimationFrame(assemblePixels);
    }
    frame = requestAnimationFrame(resolveCode);
  }
  reduced.addEventListener("change", () => play(selected));
  setupRolePicker(play);
}

if (title) setupTitles();
