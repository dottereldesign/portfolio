const title = document.querySelector(".hero__title span");
const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function setRandomGlyph(letter) {
  letter.dataset.random = characters[randomBetween(0, characters.length - 1)];
}

function scrambleText(element) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pending = [];
  // Keep each real glyph in flow so the name holds its spacing during the reveal.
  const letters = [...element.textContent.trim()].map((character) => {
    const letter = document.createElement("span");
    letter.className = "scramble-character";
    letter.textContent = character;
    if (character === " ") {
      letter.classList.add("scramble-space");
    } else if (!reducedMotion) {
      setRandomGlyph(letter);
      pending.push({ letter, resolveAt: randomBetween(10, 42) });
    }
    return letter;
  });
  element.replaceChildren(...letters);
  element.classList.add("is-scramble-ready");

  let frame = 0;
  let lastChange = 0;
  function animate(now) {
    if (now - lastChange >= 42) {
      lastChange = now;
      frame++;
      for (let i = pending.length - 1; i >= 0; i--) {
        if (pending[i].resolveAt <= frame) {
          delete pending[i].letter.dataset.random;
          pending.splice(i, 1);
        }
      }
      if (!pending.length) return;
      setRandomGlyph(pending[randomBetween(0, pending.length - 1)].letter);
    }
    window.requestAnimationFrame(animate);
  }
  if (pending.length) window.requestAnimationFrame(animate);
}

if (title) scrambleText(title);
