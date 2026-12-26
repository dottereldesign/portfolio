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

function turnLogo({ svg, lower }, variation) {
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
    const cascade = variation === 3;
    // Cascade turns the right stroke first, then the middle stroke and J.
    const delay = cascade ? i * 0.065 : 0;
    const pivot = cascade ? [489, 319, 116][i] - 287 : 0;
    const px = originX + pivot / Math.SQRT2;
    const py = originY - pivot / Math.sqrt(6);
    return track(0.1 + delay, 0.49 + delay - (cascade ? 0.13 : 0), p => {
      const t = ease(p);
      const arc = Math.sin(Math.PI * t);
      let angle = 45 * (1 - t);
      let tilt = pitch * t;
      let scale = mix(flatSize, 1, t);
      let dx = 0;
      let dy = -5 * arc;
      switch (variation) {
        case 1: // Leave room for the far corner until the plate tilts down.
          scale -= 0.12 * arc;
          break;
        case 2: // Orbit around the disc before docking from the right.
          angle += 76 * arc;
          tilt = pitch * out(p);
          dx = -48 * Math.sin(2 * Math.PI * t) * (1 - t) + 12 * arc;
          dy = 28 * arc;
          scale -= 0.19 * arc;
          break;
        case 3: // Fan the strokes out as they take turns dropping into place.
          dx = (1 - i) * 22 * arc;
          dy = -15 * arc;
          angle -= 18 * arc;
          break;
        case 4: // Pivot almost edge-on, then open back out to the desk angle.
          angle = 45 * (1 - ease(range(p, 0.05, 0.75)));
          tilt = mix(0, 1.46, ease(range(p, 0, 0.53))) +
            (pitch - 1.46) * ease(range(p, 0.53, 1));
          dy = 48 * arc;
          break;
        case 5: // A full clockwise sweep less the final 45°.
          angle = -315 * (1 - t);
          scale = mix(flatSize, 1, ease(range(p, 0.59, 1)));
          tilt = pitch * ease(range(p, 0.22, 0.91));
          break;
      }
      const cx = mix(centreX + pivot * flatSize, px, t) + dx;
      const cy = mix(centreY, floor + py, t) + dy;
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
  return track(0.74, 0.99, (p) => {
    expandLine(p);
    expandScreen(p);
    dimLine(p);
    lightLamp(p);
  });
}

// Each preset also has a different way of fitting out the J. All equipment
// stays hidden until the last stroke of the logo has settled at 49%.
function workstation({ monitor, tower, lamp, keys, chair }, variation) {
  // The mouse and pad share a group with the keyboard in the static art.
  const [board, pad, pointer] = keys.children;
  const keyboard = add(keys, "g");
  const mouse = add(keys, "g");
  keyboard.append(board);
  mouse.append(pad, pointer);
  const tracks = [];
  function fit(el, start, x, y, anchorX, anchorY) {
    tracks.push(track(start, start + 0.19, (p, last) => {
      if (last === undefined || last < 0.25) fade(el, ease(range(p, 0, 0.25)));
      const remaining = 1 - seat(p);
      if (variation === 2) {
        const arc = 0.7 * Math.sin(p * Math.PI) * remaining;
        move(el, x * remaining - y * arc, y * remaining + x * arc);
      } else if (variation === 3) {
        move(el, 0, -125 * remaining);
      } else if (variation === 4 || variation === 5) {
        const size = 1 - 0.94 * remaining;
        const width = variation === 4 ? 1 : size;
        const skew = variation === 4 ? remaining * 0.45 : 0;
        el.setAttribute("transform", `translate(${anchorX} ${anchorY}) matrix(${width} 0 ${skew} ${size} 0 0) translate(${-anchorX} ${-anchorY})`);
      } else {
        move(el, x * remaining, y * remaining);
      }
    }));
  }

  const rightFirst = variation === 2 || variation === 3;
  fit(monitor, rightFirst ? 0.55 : 0.5, 0, -152, 235, 303);
  fit(tower, rightFirst ? 0.5 : 0.55, variation === 2 ? 168 : 0, -118, 302, 410);
  fit(lamp, 0.6, -65, -38, 88, 300);
  fit(keyboard, 0.65, -94, 54, 195, 317);
  fit(mouse, 0.69, -75, 43, 239, 340);
  tracks.push(arrive(chair, 0.745, 0.97, -90, 90 / Math.sqrt(3)));
  return tracks;
}

function assembly(parts, variation) {
  const tracks = [
    ...turnLogo(parts, variation),
    ...workstation(parts, variation),
    boot(parts),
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

function initAssembly(stage, controls) {
  const image = stage.querySelector(".hero__mark");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const picker = controls.querySelector("select");
  const requested = new URLSearchParams(location.search).get("motion");
  if ([...picker.options].some(option => option.value === requested)) picker.value = requested;

  let template, controller, timeout, frame, svg;
  function stop() {
    clearTimeout(timeout);
    controller?.abort();
    cancelAnimationFrame(frame);
    if (svg?.isConnected) {
      svg.remove();
      performance.mark("jw:assembly:end");
    }
    stage.classList.remove("is-playing");
    stage.classList.add("is-ready");
  }

  async function play() {
    if (controller) stop();
    controller = new AbortController();
    const { signal } = controller;
    function fallback(error) {
      if (signal.aborted) return;
      stop();
      console.warn("Using the static JW illustration.", error);
    }

    try {
      if (!template) {
        timeout = setTimeout(stop, 2200);
        const artwork = await readArtwork(image.src, signal);
        if (signal.aborted) return;
        clearTimeout(timeout);
        template = artwork;
      }
      svg = document.importNode(template, true);
      if (image.clientWidth <= 240) svg.setAttribute("stroke-width", 3);
      const render = assembly(prepare(svg), Number(picker.value));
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

  function choose() {
    const url = new URL(location.href);
    url.searchParams.set("motion", picker.value);
    history.replaceState(history.state, "", url);
    play();
  }

  picker.addEventListener("change", choose);
  for (const button of controls.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => {
      const count = picker.options.length;
      picker.selectedIndex = (picker.selectedIndex + Number(button.dataset.step) + count) % count;
      choose();
    });
  }
  controls.querySelector("[data-replay]").addEventListener("click", play);
  reduce.addEventListener("change", stop);
  window.addEventListener("pagehide", stop);
  if (reduce.matches || (location.hash && location.hash !== "#top")) {
    stage.classList.add("is-ready");
  } else {
    play();
  }
}

const stage = document.querySelector(".hero__stage");
if (stage) initAssembly(stage, document.querySelector(".motion-picker"));
