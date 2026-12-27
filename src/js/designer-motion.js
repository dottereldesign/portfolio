const settle = "cubic-bezier(.2,.75,.2,1)";
const sweep = "cubic-bezier(.65,0,.2,1)";

// Measure the shaped word before splitting it. Keep each advance in em so the
// line stays centred and keeps its original width, even during a resize.
function wordMetrics(element, text) {
  const em = parseFloat(getComputedStyle(element).fontSize);
  const range = document.createRange();
  range.selectNodeContents(element.firstChild);
  let width = 0;
  const advances = [...text].map((_, i) => {
    range.setEnd(element.firstChild, i + 1);
    const previous = width;
    width = range.getBoundingClientRect().width / em;
    return width - previous;
  });
  return { advances, width };
}

// Inline SVG shares the surrounding text baseline. Drawing the actual font
// outlines keeps this in sync with the chosen Inter weight and tracking.
function inkDrawing(text, width) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const lettering = document.createElementNS(ns, "text");
  svg.style.cssText = `width:${width}em;height:.78em;overflow:visible;vertical-align:baseline`;
  lettering.setAttribute("y", ".78em");
  lettering.style.cssText = "font:inherit;letter-spacing:inherit;fill:currentColor;stroke:currentColor;stroke-width:.009em";
  lettering.textContent = text;
  svg.append(lettering);
  return svg;
}

export function animateDesigner(element, index) {
  performance.mark("jw:designer:start");
  const text = element.textContent;
  const animations = [];
  let cleanedUp = false;

  function cleanup() {
    if (cleanedUp) return;
    cleanedUp = true;
    for (const animation of animations) animation.cancel();
    element.textContent = text;
    performance.mark("jw:designer:end");
  }

  function play(target, frames, duration, delay, easing = settle) {
    animations.push(target.animate(frames, { duration, delay, easing, fill: "both" }));
  }

  const { advances, width } = wordMetrics(element, text);
  if (index === 3) { // Wipe
    play(element, [
      { clipPath: "polygon(-15% 0,-15% 0,0 100%,-15% 100%)" },
      { clipPath: "polygon(-15% 0,102% 0,117% 100%,-15% 100%)" },
    ], 970, 90, sweep);
  } else if (index === 7) { // Draw
    const svg = inkDrawing(text, width);
    element.replaceChildren(svg);
    play(svg.firstChild, [
      { strokeDasharray: "0em 5em", fillOpacity: 0 },
      { strokeDasharray: "5em 0em", fillOpacity: 0, offset: .73 },
      { strokeDasharray: "5em 0em", fillOpacity: 1, strokeOpacity: 0 },
    ], 1180, 100, "ease-in-out");
  } else {
    const word = document.createElement("span");
    word.style.cssText = `display:inline-block;width:${width}em;clip-path:inset(0 -.025em)`;
    const center = (text.length - 1) / 2;
    [...text].forEach((character, i) => {
      const letter = document.createElement("span");
      letter.style.cssText = `display:inline-block;text-align:left;width:${advances[i]}em`;
      letter.textContent = character;
      word.append(letter);
      const distance = Math.abs(i - center);
      switch (index) {
        case 0: // Tracking
          play(letter, [
            { transform: `translateX(${(center - i) * .19}em)`, opacity: 0 },
            { transform: "translateX(0)", opacity: 1 },
          ], 950, 100 + distance * 45);
          break;
        case 1: // Curtain
          play(letter, [
            { transform: "translateY(100%)" },
            { transform: "translateY(0)" },
          ], 680, 100 + i * 66, sweep);
          break;
        case 2: // Hinge
          letter.style.transformOrigin = "left center";
          play(letter, [
            { transform: "perspective(3em) rotateY(90deg)", opacity: 0 },
            { transform: "perspective(3em) rotateY(0deg)", opacity: 1 },
          ], 760, 130 + i * 54);
          break;
        case 4: // Split
          play(letter, [
            { transform: `translateY(${i < center ? -100 : 100}%)` },
            { transform: "translateY(0)" },
          ], 800, 120 + distance * 68, sweep);
          break;
        case 5: // Float
          play(letter, [
            { transform: `translateY(.39em) rotate(${i % 2 ? 9 : -9}deg)`, opacity: 0 },
            { transform: "translateY(0) rotate(0deg)", opacity: 1 },
          ], 860, 90 + [4, 2, 6, 0, 3, 1, 5, 7][i] * 49);
          break;
        case 6: // Outline
          play(letter, [
            { webkitTextFillColor: "transparent", webkitTextStrokeWidth: ".009em", opacity: 0 },
            { webkitTextFillColor: "transparent", webkitTextStrokeWidth: ".009em", opacity: 1, offset: .36 },
            { webkitTextFillColor: "transparent", webkitTextStrokeWidth: ".009em", opacity: 1, offset: .6 },
            { webkitTextFillColor: "currentColor", webkitTextStrokeWidth: "0em", opacity: 1 },
          ], 850, 95 + (text.length - i - 1) * 47, "ease-in-out");
          break;
        case 8: // Wave
          play(letter, [
            { transform: "translateY(.32em)", opacity: 0 },
            { transform: "translateY(-.105em)", opacity: 1, offset: .44 },
            { transform: "translateY(.022em)", offset: .76 },
            { transform: "translateY(0)" },
          ], 660, 100 + i * 77, "ease-out");
          break;
        case 9: // Focus
          play(letter, [
            { transform: "scale(.25)", opacity: 0 },
            { transform: "scale(1)", opacity: 1 },
          ], 630, 80 + distance * 145, sweep);
          break;
      }
    });
    element.replaceChildren(word);
  }
  const finished = Promise.all(animations.map(animation => animation.finished)).then(cleanup, cleanup);
  return { finished, stop: cleanup };
}
