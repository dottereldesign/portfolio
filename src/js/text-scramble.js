import { setupHeroPicker } from "./hero-picker.js?v=intros-1";

const intro = document.querySelector(".hero__intro");
const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function scrambleText(element) {
  const text = element.textContent.trim();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const pending = [];

  function setRandomGlyph(letter) {
    letter.dataset.random = characters[randomBetween(0, characters.length - 1)];
  }

  // The temporary digits sit over each real glyph so the name keeps its width.
  const letters = [...text].map((character) => {
    const letter = document.createElement("span");
    letter.className = "scramble-character";
    if (character === " ") letter.classList.add("scramble-space");
    if (character === "i" || character === "l") letter.classList.add("scramble-narrow");
    const glyph = document.createElement("span");
    glyph.className = "scramble-glyph";
    glyph.textContent = character;
    letter.appendChild(glyph);
    if (character !== " ") {
      setRandomGlyph(letter);
      pending.push({ letter, resolveAt: randomBetween(10, 42) });
    }
    return letter;
  });

  element.replaceChildren(...letters);
  if (!pending.length) return;

  performance.mark("jw:scramble:start");
  let currentChange = 0;
  let lastChange = 0;
  let frame;

  function animate(now) {
    if (now - lastChange >= 42) {
      lastChange = now;
      currentChange += 1;
      for (let i = pending.length - 1; i >= 0; i--) {
        if (pending[i].resolveAt <= currentChange) {
          delete pending[i].letter.dataset.random;
          pending.splice(i, 1);
        }
      }
      if (!pending.length) {
        performance.mark("jw:scramble:end");
        return;
      }
      setRandomGlyph(pending[randomBetween(0, pending.length - 1)].letter);
    }
    frame = requestAnimationFrame(animate);
  }

  frame = requestAnimationFrame(animate);
  return () => {
    if (!pending.length) return;
    cancelAnimationFrame(frame);
    for (const { letter } of pending) delete letter.dataset.random;
    pending.length = 0;
    performance.mark("jw:scramble:end");
  };
}

if (intro) {
  const bio = intro.querySelector(".hero__bio");
  const initial = bio.textContent;
  // Public links can select a single introduction without exposing the preview controls.
  const preview = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)
    || new URLSearchParams(location.search).get("preview") === "intro";
  const controls = document.querySelector(".hero__pickers");
  controls.hidden = !preview;
  let finish;
  setupHeroPicker(controls, "intro", option => {
    finish?.();
    bio.textContent = option.dataset.bio ?? initial;
  });
  finish = scrambleText(intro.querySelector(".hero__name"));
}
