import { orbit } from "./jw-orbit.js?v=intro-1";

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

function camera(scene, zoom, x = 296.3, y = 144.6) {
  scene.setAttribute("transform", `translate(296.3 144.6) scale(${zoom}) translate(${-x} ${-y})`);
}

// The static SVG references the same extrusion twice. Split each instance into
// three rigid strokes only for the assembly and drafting sequences.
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

function blueprint({ svg, lower, upper, scene }) {
  splitPlate(svg, lower);
  splitPlate(svg, upper);
  const draft = scene.cloneNode(true);
  svg.prepend(draft);
  draft.querySelectorAll("defs, .lit").forEach((el) => el.remove());
  const guides = add(svg, "g", { fill: "none", stroke: "currentColor", "stroke-width": 1.1 });
  svg.prepend(guides);
  for (const x of [3, 77, 261, 350, 481, 590]) {
    add(guides, "path", { d: `M${x} -227v736`, "stroke-dasharray": "6 8" });
  }
  for (const y of [0, 310.27]) {
    add(guides, "path", {
      d: `M0 ${y}l355 -205M79 ${y + 44}l450 -260M0 ${y}l266 154M259 ${y + 152}l325 -188`,
    });
  }
  for (const shape of draft.querySelectorAll("polygon,path,rect,ellipse")) {
    shape.setAttribute("fill", "none");
    shape.setAttribute("stroke", "currentColor");
    shape.setAttribute("pathLength", 1);
  }
  draft.setAttribute("stroke-dasharray", "1");
  const clip = add(svg.querySelector("defs"), "clipPath", { id: "jw-scan" });
  const mask = add(clip, "path", { d: "M-10 6L610 -352V1300H-10Z" });
  scene.setAttribute("clip-path", "url(#jw-scan)");
  const pen = add(svg, "g", { stroke: "currentColor", "stroke-width": 1.8 });
  add(pen, "path", { d: "M0 0L592 -342" });
  for (const x of [3, 589])
    add(pen, "circle", { cx: x, cy: -x / Math.sqrt(3), r: 3.8, fill: "currentColor" });
  return (t) => {
    const trace = ease(range(t, 0, 0.6));
    const fill = ease(range(t, 0.32, 0.98));
    fade(guides, 0.26 * Math.sin(Math.PI * range(t, 0, 0.96)));
    draft.setAttribute("stroke-dashoffset", 1 - trace);
    fade(draft, 0.76 * (1 - range(t, 0.68, 0.92)));
    const height = 730 - 905 * fill;
    move(mask, 0, height);
    move(pen, 0, height);
    fade(pen, range(t, 0.32, 0.44) * (1 - range(t, 0.81, 0.97)));
  };
}

function liftOff(parts) {
  const { svg, upper, lower, studio, scene } = parts;
  const power = boot(parts);
  // A rising desk is occluded by the near edge of the J, including its notch.
  const clip = add(svg.querySelector("defs"), "clipPath", { id: "jw-edge" });
  add(clip, "path", { d: "M0 -250H350V409L262 460L187 417L241 385V361L153 310L77 353L0 310Z" });
  const lift = studio.parentNode;
  lift.setAttribute("clip-path", "url(#jw-edge)");
  return (t) => {
    const open = seat(range(t, 0.12, 0.94) ** 1.65);
    const gap = 124.1 * (1 - open);
    const rise = seat(range(t, 0.24, 0.99) ** 1.55);
    camera(scene, 0.84 + 0.16 * ease(range(t, 0, 0.95)));
    move(upper, 0, gap);
    move(lower, 0, -gap);
    move(lift, 0, -gap);
    move(studio, 0, 275 * (1 - rise));
    fade(studio, range(t, 0.25, 0.4));
    power(range(t, 0.62, 0.96));
  };
}

function turntable(parts) {
  const { svg, studio } = parts;
  const power = boot(parts);
  return (t) => {
    orbit(svg, t);
    arrive(studio, range(t, 0.68, 0.97), 104, -60);
    power(range(t, 0.8, 1));
  };
}

function powerOn(parts) {
  const { scene, monitor, lower, upper, keys, tower, lamp, legs, top, screen } = parts;
  const power = boot(parts);
  const sun = screen.children[3];
  const bars = add(screen, "path", {
    d: Array.from({ length: 14 }, (_, i) => `M0 ${4 + i * 4}h100`).join(""),
    stroke: "#191a17",
    "stroke-width": 1.2,
  });
  return (t) => {
    const pull = ease(range(t, 0.21, 0.69));
    const zoom = 1 + 3.45 * (1 - pull) ** 2 - 0.12 * Math.sin(Math.PI * range(t, 0.46, 0.98));
    camera(scene, zoom, 114.3 + (182 * pull ** 1.8) / Math.max(1, zoom), 130.6 + 14 * pull);
    arrive(monitor, range(t, 0, 0.18), 0, 14);
    power(range(t, 0.08, 0.45));
    move(sun, 0, 9 * (1 - ease(range(t, 0.2, 0.44))));
    fade(bars, 0.55 * (1 - range(t, 0.25, 0.48)));
    arrive(keys, range(t, 0.43, 0.68), 0, 42);
    arrive(lamp, range(t, 0.46, 0.71), -14, -8);
    arrive(tower, range(t, 0.49, 0.73), 24, 14);
    arrive(top, range(t, 0.5, 0.78), 0, 75);
    for (const leg of legs) arrive(leg, range(t, 0.56, 0.81), 0, 85);
    arrive(lower, range(t, 0.63, 0.9), 0, 36);
    arrive(upper, range(t, 0.69, 1), 0, -30);
  };
}

const sequences = [assembly, blueprint, liftOff, turntable, powerOn];

async function readArtwork(src) {
  const response = await fetch(src, { signal: AbortSignal.timeout(2200) });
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

export function createIntro(stage) {
  const image = stage.querySelector(".hero__mark");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let source,
    frame,
    active,
    generation = 0;

  function stop() {
    generation++;
    cancelAnimationFrame(frame);
    active?.remove();
    active = null;
    stage.classList.remove("is-playing");
    stage.classList.add("is-ready");
  }
  reduce.addEventListener("change", stop);
  window.addEventListener("pagehide", stop);

  return async (number, explicit = false) => {
    if (!explicit && (reduce.matches || (location.hash && location.hash !== "#top"))) return stop();
    const ticket = ++generation;
    try {
      source ??= readArtwork(image.src);
      const template = await source;
      if (generation !== ticket) return;
      cancelAnimationFrame(frame);
      active?.remove();
      const svg = document.importNode(template, true);
      active = svg;
      if (image.clientWidth <= 240) svg.setAttribute("stroke-width", 3);
      stage.append(svg);
      const render = sequences[number - 1](prepare(svg));
      let start;
      const tick = (now) => {
        if (generation !== ticket) return;
        start ??= now;
        const t = (now - start) / 2650;
        if (t >= 1) return stop();
        render(t);
        frame = requestAnimationFrame(tick);
      };
      render(0);
      stage.classList.add("is-ready", "is-playing");
      frame = requestAnimationFrame(tick);
    } catch (error) {
      if (generation !== ticket) return;
      source = null;
      stop();
      console.warn("Using the static JW illustration.", error);
    }
  };
}
