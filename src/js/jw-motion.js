import { setupScreens } from "./workstations.js?v=screens-1";

const range = (t, start, end) => Math.max(0, Math.min(1, (t - start) / (end - start)));
const ease = (p) => p * p * (3 - 2 * p);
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

// The three faces in the SVG were turned -45° and pitched down from the
// header artwork in build-jw-mark.mjs. Undo those two rotations to start
// face-on. Keep the same visible edges and wall colours for the whole turn.
const pitch = Math.acos(1 / Math.sqrt(3));
const depth = 76;
const flatSize = 0.58;
const mix = (from, to, t) => from + (to - from) * t;

function wallPath(group, polygon) {
  // The second half of each wall is the first edge in reverse at depth 76.
  // Express that return edge in relative coordinates. Only the drop varies.
  const points = Array.from(polygon.points).slice(0, polygon.points.length / 2);
  const top = points.map(({ x, y }) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
  const bottom = points.slice(1).map(({ x, y }, i) =>
    `${(points[i].x - x).toFixed(2)} ${(points[i].y - y).toFixed(2)}`).reverse().join(" ");
  const path = add(group, "path", { fill: polygon.getAttribute("fill") });
  return drop => path.setAttribute("d", `M${top}v${drop}l${bottom}Z`);
}

function cascade({ svg, lower }) {
  const floor = lower.firstElementChild.y.baseVal.value;
  const { x, y, width, height } = svg.viewBox.baseVal;
  const centreX = x + width / 2;
  const centreY = y + height / 2;
  // Midpoint of the 574 × 370 header mark in the desk's projected plane.
  const originX = (287 + 185) / Math.SQRT2;
  const originY = (185 - 287) / Math.sqrt(6);
  const pieces = [];
  lower.replaceChildren();
  let group, walls;
  for (const polygon of svg.querySelectorAll("#plate polygon")) {
    if (polygon.getAttribute("fill").endsWith("-0)")) {
      group = add(lower, "g");
      walls = [];
    }
    if (polygon.getAttribute("fill").startsWith("url")) {
      walls.push(wallPath(group, polygon));
    } else {
      const face = polygon.cloneNode(true);
      face.setAttribute("data-face", pieces.length);
      group.append(face);
      pieces.push({ group, walls });
    }
  }

  return pieces.map(({ group, walls }, i) => {
    // Cascade turns the right stroke first, then the middle stroke and J.
    const delay = i * 0.065;
    const pivot = [489, 319, 116][i] - 287;
    const px = originX + pivot / Math.SQRT2;
    const py = originY - pivot / Math.sqrt(6);
    return track(0.1 + delay, 0.36 + delay, p => {
      const t = ease(p);
      const arc = Math.sin(Math.PI * t);
      const angle = 45 * (1 - t) - 18 * arc;
      const tilt = pitch * t;
      const scale = mix(flatSize, 1, t);
      const cx = mix(centreX + pivot * flatSize, px, t) + (1 - i) * 22 * arc;
      const cy = mix(centreY, floor + py, t) - 15 * arc;
      const stretch = Math.cos(tilt) * Math.sqrt(3);
      const drop = depth * Math.sin(tilt) / stretch;
      group.setAttribute("transform", `translate(${cx} ${cy}) rotate(${angle}) scale(${scale} ${scale * stretch}) translate(${-px} ${-py})`);
      for (const draw of walls) draw(drop);
    });
  });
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

// The panel powers up during assembly. Leave a brief black handoff between
// the Acer boot screen and the full-size sign-in wallpaper.
const signInEnd = 4650;
function boot({ acer, spinner, wallpaper, veil, login }) {
  return [
    track(2370, 3660, p => {
      fade(acer, ease(range(p, 0, .15)) * (1 - ease(range(p, .86, 1))));
      spinner.setAttribute("transform", `rotate(${p * 685 - 90})`);
      spinner.setAttribute("stroke-dasharray", `${8 + 44 * Math.sin(p * Math.PI * 2) ** 2} 100`);
    }),
    track(3760, 4120, p => fade(wallpaper, ease(p))),
    track(4020, 4430, p => fade(veil, ease(p))),
    track(4090, 4490, p => {
      fade(login, ease(p));
      move(login, 0, 3.5 * (1 - p) ** 3);
    }),
  ];
}

function assembly(parts) {
  const { monitor, tower, keys, chair } = parts;
  // Wrap the peripherals so the arrival leaves their isometric transforms intact.
  const [board, pad, pointer] = keys.children;
  const keyboard = add(keys, "g");
  const mouse = add(keys, "g");
  keyboard.append(board);
  mouse.append(pad, pointer);

  const tracks = [
    ...cascade(parts),
    arrive(tower, 0.5, 0.69, 0, -125),
    arrive(monitor, 0.55, 0.74, 0, -125),
    arrive(keyboard, 0.65, 0.84, 0, -125),
    arrive(mouse, 0.69, 0.88, 0, -125),
    arrive(chair, 0.745, 0.97, -90, 90 / Math.sqrt(3)),
  ];
  const display = boot(parts);
  return elapsed => {
    for (const paint of tracks) paint(elapsed / 3200);
    for (const paint of display) paint(elapsed);
  };
}

async function readArtwork(src, signal) {
  const response = await fetch(src, { signal });
  if (!response.ok) throw new Error("Could not load JW illustration");
  const root = new DOMParser().parseFromString(await response.text(), "image/svg+xml").documentElement;
  if (root.localName !== "svg" || !root.querySelector('[data-part="studio"]'))
    throw new Error("Invalid JW illustration");
  // Embedded images have their own rules for small viewports and close-ups.
  root.querySelectorAll("view, style, #flat-preview").forEach(element => element.remove());
  root.setAttribute("class", "hero__motion");
  root.setAttribute("aria-hidden", "true");
  return root;
}

function initAssembly(stage) {
  const image = stage.querySelector(".hero__mark");
  if (!image) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const controller = new AbortController();
  const { signal } = controller;
  let svg, frame, start, render, timeout;
  setupScreens(stage, image, loadDesign);
  if (reduce.matches || (location.hash && location.hash !== "#top")) return stop();
  timeout = setTimeout(stop, 2200);

  function stop() {
    clearTimeout(timeout);
    controller.abort();
    cancelAnimationFrame(frame);
    if (svg?.isConnected) {
      svg.remove();
      performance.mark("jw:assembly:end");
    }
    // The screen picker stays mounted. Release the detached animation tree.
    svg = null;
    render = null;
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

  function tick(now) {
    try {
      start ??= now;
      const elapsed = now - start;
      if (elapsed >= signInEnd) return stop();
      render(elapsed);
      frame = requestAnimationFrame(tick);
    } catch (error) {
      fallback(error);
    }
  }

  // If a new design is chosen during assembly, paint it at the current
  // point in the same sequence. Once complete only the static img changes.
  async function loadDesign() {
    if (signal.aborted) return;
    const src = image.src;
    try {
      const artwork = await readArtwork(src, signal);
      if (signal.aborted || src !== image.src) return;
      clearTimeout(timeout);
      const next = document.adoptNode(artwork);
      if (image.clientWidth <= 240) next.setAttribute("stroke-width", 3);
      render = assembly(prepare(next));
      render(start === undefined ? 0 : performance.now() - start);
      if (svg) {
        svg.replaceWith(next);
      } else {
        image.after(next);
        performance.mark("jw:assembly:start");
        stage.classList.add("is-ready", "is-playing");
        frame = requestAnimationFrame(tick);
      }
      svg = next;
    } catch (error) {
      if (src === image.src) fallback(error);
    }
  }
  loadDesign();
}

const stage = document.querySelector(".hero__stage");
if (stage) initAssembly(stage);
