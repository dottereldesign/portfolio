const title = document.querySelector(".hero__title span");
const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function scrambleText(element) {
  const text = element.textContent.trim();
  element.classList.remove("is-scramble-ready");

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion) performance.mark("jw:scramble:start");

  const letters = [...text].map((character) => {
    const letter = document.createElement("span");
    letter.className = "scramble-character is-resolved";
    letter.setAttribute("aria-hidden", "true");
    const isSpace = character === " ";
    if (isSpace) letter.classList.add("scramble-space");
    const glyph = document.createElement("span");
    glyph.className = "scramble-glyph";
    glyph.textContent = isSpace ? "" : character;
    letter.appendChild(glyph);
    return { character, letter, glyph, isSpace };
  });

  // Batch the reads before setting widths so each letter doesn't force layout.
  element.replaceChildren(...letters.map(({ letter }) => letter));
  const fontSize = parseFloat(getComputedStyle(element).fontSize);
  for (const state of letters) {
    state.finalWidth = state.isSpace ? fontSize * 0.3 : state.glyph.getBoundingClientRect().width;
  }

  let nameWidth = 0;
  const pending = [];
  for (const state of letters) {
    const width = state.finalWidth / fontSize + 0.06;
    nameWidth += width;
    state.letter.style.width = `${width}em`;
    state.letter.style.textAlign = "left";
    if (reducedMotion || state.isSpace) continue;
    state.letter.classList.remove("is-resolved");
    state.resolveAt = randomBetween(10, 42);
    setRandomGlyph(state);
    pending.push(state);
  }

  // The temporary letters and digits all use the same monospace advance.
  if (pending.length) {
    const randomWidth = pending[0].glyph.getBoundingClientRect().width;
    for (const { glyph, finalWidth } of pending) {
      glyph.style.transform = `scaleX(${Math.min(1, finalWidth / randomWidth)})`;
    }
  }

  element.parentElement.style.setProperty("--name-width", nameWidth.toFixed(3));
  element.classList.add("is-scramble-ready");
  if (reducedMotion) return;

  const frameDelay = 42;
  let currentChange = 0;
  let lastChange = 0;

  function setRandomGlyph(letter) {
    letter.glyph.textContent = characters[randomBetween(0, characters.length - 1)];
  }

  function animate(now) {
    if (now - lastChange < frameDelay) {
      window.requestAnimationFrame(animate);
      return;
    }

    lastChange = now;
    currentChange += 1;

    for (let i = pending.length - 1; i >= 0; i--) {
      const letter = pending[i];
      if (letter.resolveAt <= currentChange) {
        letter.glyph.textContent = letter.character;
        letter.glyph.style.transform = "none";
        letter.letter.classList.add("is-resolved");
        pending.splice(i, 1);
      }
    }
    if (!pending.length) {
      performance.mark("jw:scramble:end");
      return;
    }
    setRandomGlyph(pending[randomBetween(0, pending.length - 1)]);

    window.requestAnimationFrame(animate);
  }

  window.requestAnimationFrame(animate);
}

if (title) {
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => scrambleText(title));
  } else {
    scrambleText(title);
  }
}
