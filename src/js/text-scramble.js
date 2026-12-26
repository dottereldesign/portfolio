const title = document.querySelector(".hero__title span");
const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function scrambleText(element) {
  const text = element.textContent.trim();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pending = [];

  function setRandomGlyph(letter) {
    letter.dataset.random = characters[randomBetween(0, characters.length - 1)];
  }

  // Keep each real glyph in flow. The temporary digits sit over it so a
  // changed stylistic set or late font load never leaves stale letter widths.
  const letters = [...text].map((character) => {
    const letter = document.createElement("span");
    letter.className = "scramble-character";
    if (character === " ") letter.classList.add("scramble-space");
    if (character === "i" || character === "l") letter.classList.add("scramble-narrow");
    const glyph = document.createElement("span");
    glyph.className = "scramble-glyph";
    glyph.textContent = character;
    letter.appendChild(glyph);
    if (!reducedMotion && character !== " ") {
      setRandomGlyph(letter);
      pending.push({ letter, resolveAt: randomBetween(10, 42) });
    }
    return letter;
  });

  element.replaceChildren(...letters);
  element.classList.add("is-scramble-ready");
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

function setupLettering(element, controls) {
  const picker = controls.querySelector("select");
  const url = new URL(location.href);
  const requested = url.searchParams.get("lettering");
  if ([...picker.options].some(option => option.value === requested)) picker.value = requested;

  function applyStyle() {
    element.parentElement.style.fontFeatureSettings = `"ss${picker.value.padStart(2, "0")}"`;
  }

  applyStyle();
  const finish = scrambleText(element);

  function choose() {
    finish?.();
    applyStyle();
    const url = new URL(location.href);
    url.searchParams.set("lettering", picker.value);
    history.replaceState(history.state, "", url);
  }

  picker.addEventListener("change", choose);
  for (const button of controls.querySelectorAll("button")) {
    button.addEventListener("click", () => {
      const count = picker.options.length;
      picker.selectedIndex = (picker.selectedIndex + Number(button.dataset.step) + count) % count;
      choose();
    });
  }
}

if (title) setupLettering(title, document.querySelector(".lettering-picker"));
