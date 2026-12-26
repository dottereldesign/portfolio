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

function boot({ screen, lamp }) {
  // The bezel is already black. Reveal the fixed wallpaper from the top
  // along that same curve, extending just past the glass at both ends.
  const reveal = add(screen.parentNode, "clipPath", { id: "jw-screen-reveal" });
  const edge = add(reveal, "path", { d: "M-2 -54H102V10Q50 -12 -2 10Z" });
  screen.setAttribute("clip-path", "url(#jw-screen-reveal)");
  const lights = lamp.querySelectorAll(".lit");
  return [
    track(0.74, 0.96, p => move(edge, 0, 52 * ease(p))),
    track(0.845, 0.99, p => {
      for (const light of lights) fade(light, ease(p));
    }),
  ];
}

function assembly(parts) {
  const { monitor, tower, lamp, keys, chair } = parts;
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
    arrive(lamp, 0.6, 0.79, 0, -125),
    arrive(keyboard, 0.65, 0.84, 0, -125),
    arrive(mouse, 0.69, 0.88, 0, -125),
    arrive(chair, 0.745, 0.97, -90, 90 / Math.sqrt(3)),
    ...boot(parts),
  ];
  return t => {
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
        const t = (now - start) / 3200;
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
