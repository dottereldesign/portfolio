const range = (t, start, end) => Math.max(0, Math.min(1, (t - start) / (end - start)));
const ease = (p) => p * p * (3 - 2 * p);
const out = (p) => 1 - (1 - p) ** 3;
// A short, damped rebound as rigid parts meet.
const seat = (p) => (p === 1 ? 1 : 1 - (1 + 10 * p) * Math.exp(-10 * p) * Math.cos(6 * p));
const move = (el, x, y) => el.setAttribute("transform", `translate(${x} ${y})`);
const fade = (el, value) => el.setAttribute("opacity", value);
function add(parent, tag, attrs = {}) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  parent.append(el);
  return el;
}

function prepare(svg) {
  const parts = {};
  for (const el of svg.querySelectorAll("[data-part]")) parts[el.dataset.part] = el;
  return { svg, ...parts };
}

// Split the single JW into three rigid strokes for the assembly.
function splitPlate(svg, plate) {
  const offset = plate.firstElementChild.y.baseVal.value;
  plate.replaceChildren();
  const layer = add(plate, "g", { transform: `translate(0 ${offset})` });
  const pieces = [];
  for (const polygon of svg.querySelectorAll("#plate polygon")) {
    if (polygon.getAttribute("fill").endsWith("-0)")) pieces.push(add(layer, "g"));
    pieces.at(-1).append(polygon.cloneNode(true));
  }
  return pieces;
}

// Apply the initial and final poses once. Only moving parts need SVG writes.
function track(start, end, paint) {
  let last;
  return (time) => {
    const p = range(time, start, end);
    if (p === last) return;
    paint(p, last);
    last = p;
  };
}

function arrive(el, start, end, x, y) {
  return track(start, end, (p, last) => {
    const remaining = 1 - seat(p);
    move(el, x * remaining, y * remaining);
    if (last === undefined || last < 0.24) fade(el, ease(range(p, 0, 0.24)));
  });
}

// Reveal the display from a horizontal line in its 100 x 60 local coordinates,
// before applying the monitor's isometric projection.
function boot({ screen, lamp }) {
  const face = screen.parentNode;
  const glass = add(face, "rect", { width: 100, height: 60, fill: "#191a17", stroke: "none" });
  face.prepend(glass);
  const line = add(face, "rect", { fill: "#fffef9", stroke: "none", x: 0, y: 29, width: 100, height: 2 });
  const lights = lamp.querySelectorAll(".lit");
  const expandLine = track(0, 0.28, (p) => {
    const width = out(p);
    line.setAttribute("transform", `translate(${50 * (1 - width)} 0) scale(${width} 1)`);
  });
  const expandScreen = track(0.25, 0.87, (p) => {
    const height = out(p);
    screen.setAttribute("transform", `translate(0 ${30 * (1 - height)}) scale(1 ${height})`);
  });
  const dimLine = track(0.27, 0.54, (p) => fade(line, 1 - p));
  const lightLamp = track(0.42, 1, (p) => {
    for (const light of lights) fade(light, ease(p));
  });
  return track(0.66, 0.97, (p) => {
    expandLine(p);
    expandScreen(p);
    dimLine(p);
    lightLamp(p);
  });
}

function assembly(parts) {
  const { svg, lower, keys, monitor, tower, lamp, mat, chair } = parts;
  const base = splitPlate(svg, lower).reverse();
  const tracks = [
    ...base.map((piece, i) => {
      const start = 0.045 * i;
      return arrive(piece, start, start + 0.31, (i - 1) * 60, 44 - 18 * i);
    }),
    arrive(mat, 0.25, 0.48, -42, 42 / Math.sqrt(3)),
    arrive(monitor, 0.29, 0.6, 0, -165),
    arrive(tower, 0.35, 0.66, 0, -144),
    arrive(lamp, 0.41, 0.71, -54, -31),
    arrive(keys, 0.47, 0.77, -98, 57),
    // Roll into the J once the keyboard has cleared the opening.
    arrive(chair, 0.61, 0.92, -88, 88 / Math.sqrt(3)),
    boot(parts),
  ];
  return (t) => {
    for (const paint of tracks) paint(t);
  };
}

async function readArtwork(src, signal) {
  const response = await fetch(src, { signal });
  if (!response.ok) throw new Error("Could not load JW illustration");
  const root = new DOMParser().parseFromString(await response.text(), "image/svg+xml").documentElement;
  if (root.localName !== "svg" || !root.querySelector('[data-part="studio"]'))
    throw new Error("Invalid JW illustration");
  // An inline SVG shares its document's stylesheet. Use the site's theme here
  // instead of copying the standalone image's media queries into the page.
  root.querySelectorAll("style").forEach((style) => style.remove());
  root.setAttribute("class", "hero__motion");
  root.setAttribute("aria-hidden", "true");
  return root;
}

async function initAssembly(stage) {
  const image = stage.querySelector(".hero__mark");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  if (!image || reduce.matches || (location.hash && location.hash !== "#top")) {
    stage.classList.add("is-ready");
    return;
  }

  const controller = new AbortController();
  const { signal } = controller;
  const timeout = setTimeout(stop, 2200);
  let svg, frame;

  function stop() {
    clearTimeout(timeout);
    controller.abort();
    cancelAnimationFrame(frame);
    if (svg?.isConnected) {
      svg.remove();
      performance.mark("jw:assembly:end");
    }
    stage.classList.remove("is-playing");
    stage.classList.add("is-ready");
  }

  function fallback(error) {
    if (signal.aborted) return;
    stop();
    console.warn("Using the static JW illustration.", error);
  }

  reduce.addEventListener("change", stop, { signal });
  window.addEventListener("pagehide", stop, { signal });

  try {
    const artwork = await readArtwork(image.src, signal);
    clearTimeout(timeout);
    if (signal.aborted) return;
    svg = document.adoptNode(artwork);
    if (image.clientWidth <= 240) svg.setAttribute("stroke-width", 3);
    const render = assembly(prepare(svg));
    let start;
    function tick(now) {
      try {
        start ??= now;
        const t = (now - start) / 2150;
        if (t >= 1) return stop();
        render(t);
        frame = requestAnimationFrame(tick);
      } catch (error) {
        fallback(error);
      }
    }

    render(0);
    stage.append(svg);
    performance.mark("jw:assembly:start");
    stage.classList.add("is-ready", "is-playing");
    frame = requestAnimationFrame(tick);
  } catch (error) {
    fallback(error);
  }
}

const stage = document.querySelector(".hero__stage");
if (stage) initAssembly(stage);
