import { setupAmpersands } from "./ampersands.js";

const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const randomGlyph = () => glyphs[Math.floor(Math.random() * glyphs.length)];

// Measure Inter before splitting the word so that the hinges keep its kerning.
function hinge(element) {
  const text = element.firstChild;
  const word = document.createElement("span");
  const range = document.createRange();
  const em = parseFloat(getComputedStyle(element).fontSize);
  range.selectNodeContents(text);
  let width = 0;
  const letters = [...text.data].map((character, i) => {
    range.setEnd(text, i + 1);
    const left = width;
    width = range.getBoundingClientRect().width / em;
    const letter = document.createElement("span");
    letter.style.cssText = "display:inline-block;text-align:left;transform-origin:left center";
    letter.style.width = (width - left) + "em";
    letter.textContent = character;
    word.append(letter);
    return letter;
  });
  word.style.display = "inline-block";
  word.style.width = width + "em";
  element.replaceChildren(word);

  const duration = 760;
  const stagger = 54;
  const end = duration + (letters.length - 1) * stagger;
  const animations = letters.map((letter, i) => {
    const animation = letter.animate([
      { transform: "perspective(3em) rotateY(90deg)", opacity: 0 },
      { transform: "perspective(3em) rotateY(0deg)", opacity: 1 },
    ], { duration, delay: i * stagger, easing: "cubic-bezier(.2,.75,.2,1)", fill: "both" });
    animation.pause();
    return animation;
  });
  performance.mark("jw:designer:start");
  return {
    draw(progress) {
      for (const animation of animations) animation.currentTime = progress * end;
    },
    stop() {
      for (const animation of animations) animation.cancel();
      element.replaceChildren(text);
      performance.mark("jw:designer:end");
    },
  };
}

// Resolve Developer from the centre out, using the real letters for spacing.
function scramble(element) {
  const text = element.textContent;
  const centre = (text.length - 1) / 2;
  const letters = [...text].map((char, i) => {
    const letter = document.createElement("span");
    letter.className = "scramble-character";
    if (char === "l") letter.classList.add("scramble-narrow");
    if (char === "r") letter.classList.add("scramble-short");
    letter.textContent = char;
    letter.dataset.random = randomGlyph();
    return { letter, lock: 9 + 6 * Math.abs(centre - i) };
  });
  element.replaceChildren(...letters.map(({ letter }) => letter));
  const entrance = element.animate(
    [{ opacity: 0, transform: "translateY(.16em)" }, { opacity: 1, transform: "translateY(0)" }],
    { duration: 340, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" },
  );
  entrance.pause();
  performance.mark("jw:scramble:start");
  let previous = -1;
  return {
    draw(progress) {
      if (entrance.currentTime < 340) entrance.currentTime = 340 * Math.min(1, progress * 5);
      const tick = Math.floor(progress * letters[0].lock);
      if (tick === previous) return;
      previous = tick;
      letters.forEach(({ letter, lock }, i) => {
        if (tick >= lock) delete letter.dataset.random;
        else if ((i + tick) % 3 === 0 || lock - tick < 4) letter.dataset.random = randomGlyph();
      });
    },
    stop() {
      entrance.cancel();
      element.textContent = text;
      performance.mark("jw:scramble:end");
    },
  };
}

export function setupTitles({ turn, desk }) {
  const title = document.querySelector(".hero__title");
  const designer = title.querySelector("[data-designer]");
  const developer = title.querySelector("[data-scramble]");
  const amp = title.querySelector(".hero__ampersand");
  setupAmpersands(title, amp);
  const style = getComputedStyle(designer);
  const fontReady = document.fonts.load(style.fontWeight + " " + style.fontSize + " " + style.fontFamily, designer.textContent)
    .catch(() => {}); // The same measurements work with the fallback font.
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced) {
    designer.style.visibility = developer.style.visibility = "hidden";
    title.style.setProperty("--amp-opacity", "0");
  }
  title.classList.add("is-ready");
  let design, code;

  function skip() {
    design?.stop();
    code?.stop();
    design = code = null;
    designer.style.visibility = developer.style.visibility = "";
    title.style.removeProperty("--amp-opacity");
  }

  // Seek both effects on the SVG's clock, even when a frame is skipped.
  function sync(progress) {
    if (progress >= 1) return skip();
    if (progress < turn) return;
    if (progress < desk) {
      if (!design) {
        designer.style.visibility = "";
        design = hinge(designer);
      }
      design.draw((progress - turn) / (desk - turn));
      return;
    }
    if (!code) {
      design?.stop();
      design = null;
      designer.style.visibility = developer.style.visibility = "";
      code = scramble(developer);
    }
    const arrival = (progress - desk) / (1 - desk);
    code.draw(arrival);
    if (arrival > .65) title.style.setProperty("--amp-opacity", (arrival - .65) / .35);
  }

  return { fontReady, sync, skip };
}
