const name = document.querySelector(".hero__name");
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
    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
}

if (name) scrambleText(name);
