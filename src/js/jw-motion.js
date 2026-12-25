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
  parts.legs = [...svg.querySelectorAll('[data-part="leg"]')];
  const scene = add(svg, "g");
  scene.append(parts.lower, parts.studio.parentNode, parts.upper);
  return { svg, scene, ...parts };
}

function camera(scene, zoom) {
  scene.setAttribute("transform", `translate(296.3 144.6) scale(${zoom}) translate(-296.3 -144.6)`);
}

// The static SVG references the same extrusion twice. Split each instance into
// three rigid strokes for the assembly.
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

function arrive(el, p, x, y) {
  const remaining = 1 - seat(p);
  move(el, x * remaining, y * remaining);
  fade(el, ease(range(p, 0, 0.24)));
}

// Bring the CRT up from a horizontal phosphor line. The screen's own
// coordinate system is 100 x 60, before the monitor's isometric projection.
function boot({ screen, lamp }) {
  const face = screen.parentNode;
  const glass = add(face, "rect", { width: 100, height: 60, fill: "#191a17", stroke: "none" });
  face.prepend(glass);
  const line = add(face, "rect", { fill: "#fffef9", stroke: "none", x: 0, y: 29, width: 100, height: 2 });
  const lights = lamp.querySelectorAll(".lit");
  return (p) => {
    const width = out(range(p, 0, 0.28));
    const height = out(range(p, 0.25, 0.87));
    screen.setAttribute("transform", `translate(0 ${30 * (1 - height)}) scale(1 ${height})`);
    line.setAttribute("transform", `translate(${50 * (1 - width)} 0) scale(${width} 1)`);
    fade(line, 1 - range(p, 0.27, 0.54));
    for (const light of lights) fade(light, ease(range(p, 0.42, 1)));
  };
}

function assembly(parts) {
  const { scene, svg, lower, upper, legs, top, keys, monitor, tower, lamp } = parts;
  const base = splitPlate(svg, lower).reverse();
  const lid = splitPlate(svg, upper).reverse();
  const power = boot(parts);
  return (t) => {
    camera(scene, 0.75 + 0.25 * ease(range(t, 0.08, 0.99)));
    base.forEach((piece, i) => {
      const start = 0.045 * i;
      arrive(piece, range(t, start, start + 0.31), (i - 1) * 110, 74 - 32 * i);
    });
    legs.forEach((leg, i) => {
      const start = 0.17 + i * 0.03;
      arrive(leg, range(t, start, start + 0.22), 0, -88);
    });
    arrive(top, range(t, 0.31, 0.58), 202, -117);
    arrive(monitor, range(t, 0.42, 0.68), 0, -165);
    arrive(tower, range(t, 0.46, 0.72), 0, -144);
    arrive(lamp, range(t, 0.5, 0.74), -54, -31);
    arrive(keys, range(t, 0.53, 0.78), -98, 57);
    lid.forEach((piece, i) => {
      const start = 0.6 + (2 - i) * 0.055;
      arrive(piece, range(t, start, start + 0.29), 0, -108 + 35 * i);
    });
    power(range(t, 0.71, 0.97));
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

export async function initAssembly(stage) {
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
    svg?.remove();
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
    stage.append(svg);

    const render = assembly(prepare(svg));
    let start;
    function tick(now) {
      try {
        start ??= now;
        const t = (now - start) / 2650;
        if (t >= 1) return stop();
        render(t);
        frame = requestAnimationFrame(tick);
      } catch (error) {
        fallback(error);
      }
    }

    render(0);
    stage.classList.add("is-ready", "is-playing");
    frame = requestAnimationFrame(tick);
  } catch (error) {
    fallback(error);
  }
}
