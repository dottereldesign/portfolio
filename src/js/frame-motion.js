const frame = document.querySelector(".page-frame");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function traceFrame() {
  performance.mark("jw:frame:start");
  // Trace only the visible edges, then hand back to the full-page borders.
  const header = document.querySelector(".site-header").getBoundingClientRect();
  const x = Math.round(header.left);
  const y = Math.round(header.top);
  const width = Math.round(header.right) - x;
  const divider = Math.round(header.bottom) - 1;
  const bottom = Math.round(frame.getBoundingClientRect().bottom);
  const height = Math.min(bottom, innerHeight) - y - 1;
  const side = matchMedia("(min-width: 1025px)").matches
    ? document.querySelector(".hero__side-rail").getBoundingClientRect()
    : null;

  const layer = document.createElement("div");
  layer.className = "frame-drawing";
  // Keep the initial border state intact until all geometry reads are done.
  frame.classList.add("is-ready", "is-drawing");
  const strokes = [];

  function stroke(left, top, width, height, delay, duration) {
    if (width < 1 || height < 1) return;
    const ink = document.createElement("i");
    Object.assign(ink.style, {
      left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px`,
    });
    layer.append(ink);
    strokes.push(ink.animate([
      { transform: width === 1 ? "scaleY(0)" : "scaleX(0)", opacity: 0.42 },
      { transform: "none" },
    ], { delay, duration, easing: "cubic-bezier(.42,0,.18,1)", fill: "backwards" }));
  }

  // Start at the logo and follow each junction across the header and down the sides.
  stroke(x, y, width, 1, 0, 680);
  stroke(x, y + 1, 1, height, 0, 940);
  stroke(x, divider, width, 1, 145, 710);
  stroke(x + width - 1, y + 1, 1, height, 655, 820);
  if (side) {
    const inner = Math.round(side.right) - 1;
    const end = Math.round(side.bottom) - 1;
    stroke(inner, divider + 1, 1, end - divider, 240, 940);
    stroke(x + 1, end, inner - x - 1, 1, 905, 240);
  }
  if (bottom <= innerHeight) stroke(x + 1, bottom - 1, width - 2, 1, 940, 570);
  frame.append(layer);

  function finish() {
    if (!layer.isConnected) return;
    window.removeEventListener("scroll", finish);
    window.removeEventListener("resize", finish);
    reduced.removeEventListener("change", finish);
    for (const stroke of strokes) stroke.cancel();
    layer.remove();
    frame.classList.remove("is-drawing");
    performance.mark("jw:frame:end");
  }

  window.addEventListener("scroll", finish, { passive: true });
  window.addEventListener("resize", finish);
  reduced.addEventListener("change", finish);
  Promise.allSettled(strokes.map(stroke => stroke.finished)).then(finish);
}

if (frame.animate && !reduced.matches) traceFrame();
else frame.classList.add("is-ready");
