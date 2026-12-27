const clamp = t => Math.max(0, Math.min(1, t));
const fade = t => t * t * (3 - 2 * t);
// A single soft overshoot of about 4%, with zero velocity at rest.
const settle = t => (1 - t) ** 3 * (1 - 3.4 * t);

// Measure the shaped word once so the stagger keeps Inter's normal kerning.
// Restore the original text node as soon as the last letter has settled.
function liftWord(row, height) {
  const text = row.firstChild;
  const em = parseFloat(getComputedStyle(row).fontSize);
  const range = document.createRange();
  range.selectNodeContents(text);
  let width = 0;
  const letters = [...text.data].map((char, i) => {
    const left = width;
    range.setEnd(text, i + 1);
    width = range.getBoundingClientRect().width / em;
    const letter = document.createElement("span");
    letter.textContent = char;
    letter.style.cssText = "display:inline-block;text-align:left;width:" + (width - left) + "em";
    return letter;
  });
  row.replaceChildren(...letters);
  return {
    draw(t) {
      letters.forEach((letter, i) => {
        const delay = .34 * i / (letters.length - 1);
        const p = clamp((t - delay) / .66);
        letter.style.opacity = fade(clamp(p / .72));
        letter.style.transform = "translateY(" + height * settle(p) + "em)";
      });
    },
    stop() { row.replaceChildren(text); },
  };
}

// The mark follows a small arc into the gap between the two lines.
// Animate the path so the SVG's editorial slant and placement stay intact.
function joinWords(svg) {
  const path = svg.firstElementChild;
  path.style.transformBox = "fill-box";
  path.style.transformOrigin = "50% 65%";
  return {
    draw(t) {
      const offset = settle(t);
      const x = -.09 * offset + .042 * Math.sin(Math.PI * t) ** 2;
      svg.style.opacity = fade(clamp(t / .72));
      path.style.transform = `translate(${x}em, ${.16 * offset}em) rotate(${-14 * offset}deg) scale(${1 - .12 * offset})`;
    },
    stop() { path.removeAttribute("style"); },
  };
}

function fadeInCopy(element) {
  return {
    draw(t) {
      element.style.opacity = fade(t);
      element.style.transform = `translateY(${5 * (1 - t) ** 3}px)`;
    },
    stop() { element.style.removeProperty("transform"); },
  };
}

function phase(element, name, start, end, play) {
  element.style.opacity = 0;
  let effect, done = false;
  return progress => {
    if (done || progress < start) return;
    if (progress >= end) {
      if (effect) {
        effect.stop();
        performance.mark("jw:" + name + ":end");
      }
      element.style.removeProperty("opacity");
      done = true;
      return;
    }
    if (!effect) {
      effect = play(element);
      element.style.removeProperty("opacity");
      performance.mark("jw:" + name + ":start");
    }
    effect.draw((progress - start) / (end - start));
  };
}

export function setupTitles({ turn, desk, duration }) {
  const title = document.querySelector(".hero__title");
  const designer = title.querySelector("[data-designer]");
  const developer = title.querySelector("[data-developer]");
  const ampersand = title.querySelector(".hero__ampersand");
  const byline = document.querySelector(".hero__intro strong");
  const bio = document.querySelector(".hero__bio");
  const style = getComputedStyle(designer);
  const fontReady = document.fonts.load(style.fontWeight + " " + style.fontSize + " " + style.fontFamily, designer.textContent)
    .catch(() => {}); // Measurements also work with the fallback face.

  // Follow the JW clock. The byline starts on Developer's last frame,
  // with the paragraph following 120ms later.
  const join = desk - 600 / duration;
  const developerEnd = desk + 800 / duration;
  const phases = [
    phase(designer, "designer", turn, join, el => liftWord(el, .23)),
    phase(ampersand, "ampersand", join, desk, joinWords),
    phase(developer, "developer", desk, developerEnd, el => liftWord(el, .17)),
    phase(byline, "byline", developerEnd, developerEnd + 500 / duration, fadeInCopy),
    phase(bio, "bio", developerEnd + 120 / duration, developerEnd + 700 / duration, fadeInCopy),
  ];
  function sync(progress) {
    for (const update of phases) update(progress);
  }
  const skip = () => sync(1);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) skip();
  title.classList.add("is-ready");
  return { fontReady, sync, skip };
}
