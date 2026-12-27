const frame = document.querySelector(".page-frame");
const header = document.querySelector(".site-header");
const rail = document.querySelector(".hero__side-rail");
const picker = header.querySelector(".frame-picker");
const select = picker.querySelector("select");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const glide = "cubic-bezier(.42,0,.18,1)";

// Only trace the visible edges. The page itself can be many screens tall.
function visibleLines() {
  const box = header.getBoundingClientRect();
  const x = Math.round(box.left);
  const y = Math.round(box.top);
  const right = Math.round(box.right) - 1;
  const divider = Math.round(box.bottom) - 1;
  const bottom = Math.round(frame.getBoundingClientRect().bottom);
  const height = Math.min(bottom, innerHeight) - y;
  const lines = {
    top: { x, y, length: right - x + 1 },
    bar: { x, y: divider, length: right - x + 1 },
    left: { x, y: y + 1, length: height - 1, vertical: true },
    right: { x: right, y: y + 1, length: height - 1, vertical: true },
  };
  if (matchMedia("(min-width: 1025px)").matches) {
    const side = rail.getBoundingClientRect();
    const end = Math.round(side.bottom) - 1;
    const inner = Math.round(side.right) - 1;
    lines.rail = { x: inner, y: divider + 1, length: end - divider, vertical: true };
    lines.foot = { x: x + 1, y: end, length: inner - x - 1 };
  }
  if (bottom <= innerHeight) lines.base = { x: x + 1, y: bottom - 1, length: right - x - 1 };
  return lines;
}

function drawFrame(layer, style) {
  const lines = visibleLines();
  const { top, bar, left, right, rail, foot, base } = lines;
  const animations = [];

  function stroke(line, delay, duration, origin = 0, effect = "draw", easing = glide) {
    if (!line || line.length < 1) return;
    const { x, y, length, vertical } = line;
    const ink = document.createElement("i");
    const scale = n => `scale${vertical ? "Y" : "X"}(${n})`;
    const shift = n => `translate${vertical ? "X" : "Y"}(${n}px)`;
    Object.assign(ink.style, {
      left: `${x}px`, top: `${y}px`,
      width: `${vertical ? 1 : length}px`, height: `${vertical ? length : 1}px`,
      transformOrigin: vertical ? `50% ${origin}%` : `${origin}% 50%`,
    });
    layer.append(ink);
    let frames = [{ transform: scale(0), opacity: 0.42 }, { transform: "none" }];
    if (effect === "snap") {
      const inset = line === right || line === bar || line === base ? -1 : 1;
      frames = [
        { transform: shift(16 * inset), opacity: 0 },
        { transform: shift(-2 * inset), opacity: 0.35, offset: 0.74 },
        { transform: "none" },
      ];
    } else if (effect === "draft") {
      frames = [
        { transform: scale(0), opacity: 0.5 },
        { transform: scale(1 + 28 / length), opacity: 0.32, offset: 0.68 },
        { transform: "none" },
      ];
    } else if (effect === "echo") {
      ink.style.opacity = 0;
      frames = [
        { transform: `${shift(0)} ${scale(0)}`, opacity: 0 },
        { transform: `${shift(line === right ? -7 : 7)} ${scale(1)}`, opacity: 0.22, offset: 0.65 },
        { transform: "none", opacity: 0 },
      ];
    } else if (effect === "glint") {
      ink.style.opacity = 0;
      const inset = (a, b) => vertical ? `inset(${a}% 0 ${b}% 0)` : `inset(0 ${b}% 0 ${a}%)`;
      frames = [
        { clipPath: inset(0, 100), opacity: 0 },
        { clipPath: inset(0, 80), opacity: 0.55, offset: 0.2 },
        { clipPath: inset(80, 0), opacity: 0.55, offset: 0.8 },
        { clipPath: inset(100, 0), opacity: 0 },
      ];
    } else if (effect === "fade") {
      frames = [{ opacity: 0 }, {}];
    }
    animations.push(ink.animate(frames, { delay, duration, easing, fill: "backwards" }));
  }

  // Split at whole pixels so opposing strokes close without a hairline gap.
  function pieces(line, count, draw) {
    for (let i = 0; i < count; i++) {
      const start = Math.round(line.length * i / count);
      const end = Math.round(line.length * (i + 1) / count);
      const axis = line.vertical ? "y" : "x";
      draw({ ...line, [axis]: line[axis] + start, length: end - start }, i);
    }
  }

  switch (style) {
    case "1": // Trace from the logo, then follow each junction.
      stroke(top, 0, 680);
      stroke(left, 0, 940);
      stroke(bar, 145, 710);
      stroke(rail, 240, 940);
      stroke(right, 655, 820);
      stroke(foot, 905, 240);
      stroke(base, 940, 570);
      break;
    case "2": // Split from the middle of the header.
      stroke(top, 0, 610, 50);
      stroke(bar, 125, 610, 50);
      stroke(left, 500, 840);
      stroke(right, 500, 840);
      stroke(rail, 640, 820);
      stroke(foot, 1260, 240, 50);
      stroke(base, 1260, 240, 50);
      break;
    case "3": // Rise from the bottom and close the header last.
      stroke(foot, 0, 340, 50);
      stroke(base, 0, 340, 50);
      stroke(left, 0, 890, 100);
      stroke(right, 0, 890, 100);
      stroke(rail, 110, 640, 100);
      stroke(bar, 620, 650);
      stroke(top, 800, 650, 100);
      break;
    case "4": // Grow opposing brackets until the ends meet.
      Object.values(lines).forEach(line => pieces(line, 2, (part, i) => {
        stroke(part, line === bar || line === rail ? 240 : 0, 1100, i * 100);
      }));
      break;
    case "5": // Relay up the left, over the top, then down the right.
      stroke(left, 0, 450, 100, "draw", "ease-in");
      stroke(top, 450, 570, 0, "draw", "linear");
      stroke(right, 1020, 540, 0, "draw", "ease-out");
      stroke(bar, 1060, 420, 100);
      stroke(rail, 1410, 360);
      stroke(foot, 1670, 160, 100);
      stroke(base, 1490, 340, 100);
      break;
    case "6": // Snap the full-length rules into position.
      Object.values(lines).forEach((line, i) => stroke(line, i * 100, 700, 50, "snap"));
      break;
    case "7": // Stitch short marks into a continuous rule.
      Object.values(lines).forEach((line, i) => {
        const count = Math.min(16, Math.ceil(line.length / 94));
        pieces(line, count, (part, j) => stroke(part, i * 85 + j * 660 / count, 475, 50));
      });
      break;
    case "8": // Extend drafting guides past the intersections, then trim.
      Object.values(lines).forEach((line, i) => stroke(line, i * 90, 950, 50, "draft"));
      break;
    case "9": // A lighter parallel stroke reunites with each edge.
      Object.values(lines).forEach((line, i) => {
        stroke(line, i * 90, 850, 50);
        stroke(line, i * 90 + 80, 1020, 50, "echo");
      });
      break;
    case "10": // A short highlight runs along the fading-in frame.
      Object.values(lines).forEach((line, i) => {
        stroke(line, 0, 580, 0, "fade");
        stroke(line, 100 + i * 105, 970, 0, "glint", "ease-in-out");
      });
  }
  return animations;
}

function stop() {
  if (!frame.firstElementChild) return;
  window.removeEventListener("scroll", stop);
  window.removeEventListener("resize", stop);
  for (const animation of frame.getAnimations({ subtree: true })) animation.cancel();
  frame.classList.remove("is-drawing");
  frame.replaceChildren();
}

function play() {
  stop();
  const layer = document.createElement("div");
  layer.className = "frame-drawing";
  frame.append(layer);
  frame.classList.add("is-drawing");
  const strokes = drawFrame(layer, select.value);
  window.addEventListener("scroll", stop, { passive: true });
  window.addEventListener("resize", stop);
  Promise.allSettled(strokes.map(animation => animation.finished)).then(() => {
    if (layer.isConnected) stop();
  });
}

function choose() {
  const url = new URL(location.href);
  url.searchParams.set("frame", select.value);
  history.replaceState(history.state, "", url);
  play();
}

frame.classList.add("is-ready");
if (frame.animate) {
  select.value = new URLSearchParams(location.search).get("frame");
  if (select.selectedIndex < 0) select.selectedIndex = 0;
  picker.hidden = false;
  picker.querySelectorAll("[data-step]").forEach(button => {
    button.addEventListener("click", () => {
      select.selectedIndex = (select.selectedIndex + Number(button.dataset.step) + select.length) % select.length;
      choose();
    });
  });
  select.addEventListener("change", choose);
  picker.querySelector("[data-replay]").addEventListener("click", play);
  reduced.addEventListener("change", stop);
  if (!reduced.matches) play();
}
