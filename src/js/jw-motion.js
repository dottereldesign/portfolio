const intro = { duration: 3200, turn: 0.1, desk: 0.5, chair: 0.745 };
const range = (t, start, end) => Math.max(0, Math.min(1, (t - start) / (end - start)));
const ease = (p) => p * p * (3 - 2 * p);
// A short, damped rebound as rigid parts meet.
const seat = (p) => (p === 1 ? 1 : 1 - (1 + 10 * p) * Math.exp(-10 * p) * Math.cos(6 * p));
// These groups only translate. Reuse one native transform per group instead
// of allocating and parsing a new SVG transform string on every frame.
const translation = el => el.transform.baseVal.initialize(el.ownerSVGElement.createSVGTransform());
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

// The side's lower contour is the top edge shifted down by the extrusion.
// Slide a full-depth side behind a fixed cutout rather than rebuilding the
// polygon at every angle. Its gradient stays aligned along the x-axis.
function makeWall(group, polygon) {
  const edge = Array.from(polygon.points).slice(0, polygon.points.length / 2);
  const first = edge[0], last = edge.at(-1);
  const bottom = Math.max(...edge.map(p => p.y)) + depth + 2;
  // Extend the cutout by two units to keep the outer strokes intact.
  const points = [
    ...edge.map(p => [p.x, p.y]),
    [last.x + 2, last.y], [last.x + 2, bottom],
    [first.x - 2, bottom], [first.x - 2, first.y],
  ];
  const clip = add(group, "clipPath", { id: "cut-" + polygon.previousElementSibling.id });
  add(clip, "polygon", { points: points.join(" ") });
  const holder = add(group, "g", { "clip-path": "url(#" + clip.id + ")" });
  const side = polygon.cloneNode();
  holder.append(side);
  return side;
}

function cascade({ svg, lower }) {
  const plate = lower.firstElementChild;
  const floor = plate.y.baseVal.value;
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
      walls.push(makeWall(group, polygon));
    } else {
      const face = polygon.cloneNode(true);
      face.setAttribute("data-face", pieces.length);
      group.append(face);
      pieces.push({ group, walls });
    }
  }

  // Sample the original projection once. The browser interpolates between
  // poses at the display's refresh rate, even on frames when JS is busy.
  const span = .26, stagger = .065;
  const end = intro.turn + span + (pieces.length - 1) * stagger;
  const steps = 48;
  const poses = Array.from({ length: steps + 1 }, (_, index) => {
    const t = ease(index / steps);
    const arc = Math.sin(Math.PI * t);
    const angle = 45 * (1 - t) - 18 * arc;
    const scale = mix(flatSize, 1, t);
    const stretch = Math.cos(pitch * t) * Math.sqrt(3);
    const drop = depth * Math.sin(pitch * t) / stretch;
    return { t, arc, angle, scale, stretch, drop };
  });
  const full = poses.at(-1).drop;
  const offsets = poses.map(({ drop }) => "translateY(" + (drop - full) + "px)");
  const animations = [];
  pieces.forEach(({ group, walls }, i) => {
    // Cascade turns the right stroke first, then the middle stroke and J.
    const pivot = [489, 319, 116][i] - 287;
    const px = originX + pivot / Math.SQRT2;
    const py = originY - pivot / Math.sqrt(6);
    const transforms = poses.map(({ t, arc, angle, scale, stretch }) => {
      const cx = mix(centreX + pivot * flatSize, px, t) + (1 - i) * 22 * arc;
      const cy = mix(centreY, floor + py, t) - 15 * arc;
      return `translate(${cx}px, ${cy}px) rotate(${angle}deg) scale(${scale}, ${scale * stretch}) translate(${-px}px, ${-py}px)`;
    });
    const timing = {
      delay: intro.duration * (intro.turn + i * stagger),
      duration: intro.duration * span,
      fill: "both",
    };
    animations.push(group.animate({ transform: transforms }, timing));
    for (const wall of walls) animations.push(wall.animate({ transform: offsets }, timing));
  });

  return track(intro.turn, end, (p, last) => {
    if (last === 0) performance.mark("jw:turn:start");
    if (p === 1) {
      performance.mark("jw:turn:end");
      lower.replaceChildren(plate);
      for (const animation of animations) animation.cancel();
    }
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

function arrive(el, start, end, x, y, onSettled) {
  const offset = translation(el);
  const distance = Math.hypot(x, y);
  let settled = false;
  return track(start, end, (p, last) => {
    if (settled) return;
    const remaining = 1 - seat(p);
    // The spring crosses zero during the initial slide. Wait for the rebound
    // to finish, then snap the last fraction of a unit to the resting pose.
    settled = !!onSettled && p > .5 && Math.abs(remaining) * distance < .25;
    if (settled) offset.setTranslate(0, 0);
    else offset.setTranslate(x * remaining, y * remaining);
    if (last === undefined || last < 0.24) fade(el, ease(range(p, 0, 0.24)));
    if (settled) onSettled();
  });
}

// The tower starts its own clock, independent of the page-load assembly.
function boot({ acer, spinner, wallpaper, veil, login }) {
  const offset = translation(login);
  const tracks = [
    track(0, 1290, (p, last) => {
      // Only the spinner changes while the Acer logo is fully visible.
      if (last === undefined || last < .15 || p < .15 || p > .86) {
        fade(acer, ease(range(p, 0, .15)) * (1 - ease(range(p, .86, 1))));
      }
      spinner.setAttribute("transform", `rotate(${p * 685 - 90})`);
      spinner.setAttribute("stroke-dasharray", `${8 + 44 * Math.sin(p * Math.PI * 2) ** 2} 100`);
    }),
    track(1390, 1750, p => fade(wallpaper, ease(p))),
    track(1650, 2060, p => fade(veil, ease(p))),
    track(1720, 2120, p => {
      fade(login, ease(p));
      offset.setTranslate(0, 3.5 * (1 - p) ** 3);
    }),
  ];
  return elapsed => {
    for (const paint of tracks) paint(elapsed);
  };
}

function assembly(parts) {
  const { monitor, tower, keys, moogle, chair } = parts;
  // Wrap the peripherals so the arrival leaves their isometric transforms intact.
  const [board, pad, pointer] = keys.children;
  const keyboard = add(keys, "g");
  const mouse = add(keys, "g");
  keyboard.append(board);
  mouse.append(pad, pointer);

  return [
    cascade(parts),
    arrive(tower, intro.desk, 0.69, 0, -125),
    arrive(monitor, 0.55, 0.74, 0, -125),
    arrive(keyboard, 0.65, 0.84, 0, -125),
    arrive(mouse, 0.69, 0.88, 0, -125),
    arrive(moogle, 0.72, 0.94, 0, -90),
    arrive(chair, intro.chair, 0.97, -90, 90 / Math.sqrt(3), () => performance.mark("jw:chair:end")),
  ];
}

// Stop scheduling frames at rest. If the motion preference changes during
// either sequence, finish it immediately without changing the power state.
function play(duration, reduce, draw, complete) {
  const ready = performance.now();
  let start, frame;
  function cancel() {
    cancelAnimationFrame(frame);
    reduce.removeEventListener("change", finish);
    window.removeEventListener("pagehide", finish);
  }
  function finish() {
    cancel();
    draw(duration);
    complete?.();
  }
  function tick(now) {
    // The first callback can carry the timestamp of a frame that started
    // before the artwork was even ready, especially during a slow load.
    start ??= Math.max(now, ready);
    if (now - start >= duration) return finish();
    draw(Math.max(0, now - start));
    frame = requestAnimationFrame(tick);
  }
  if (reduce.matches) return finish();
  draw(0);
  reduce.addEventListener("change", finish);
  window.addEventListener("pagehide", finish);
  frame = requestAnimationFrame(tick);
  return cancel;
}

function setupPower(button, parts, reduce, source) {
  let powered = false;
  let draw, cancelBoot;
  // The wallpaper lives alongside the SVG. Start loading on intent, or
  // at power-on for touch users, during the 1.39 s firmware screen.
  const screen = parts.wallpaper.querySelector("image[data-src]");
  function loadWallpaper() {
    button.removeEventListener("pointerenter", loadWallpaper);
    button.removeEventListener("focus", loadWallpaper);
    if (screen && !screen.hasAttribute("href")) {
      screen.setAttribute("href", new URL(screen.dataset.src, source).href);
    }
  }
  button.addEventListener("pointerenter", loadWallpaper);
  button.addEventListener("focus", loadWallpaper);
  button.addEventListener("click", () => {
    powered = !powered;
    parts.svg.classList.toggle("is-powered", powered);
    button.setAttribute("aria-label", powered ? "Turn off the PC" : "Turn on the PC");
    fade(parts["power-light"], powered ? 1 : 0);
    if (powered) {
      loadWallpaper();
      draw ??= boot(parts);
      cancelBoot = play(2120, reduce, draw);
    } else {
      // Reset every screen layer, even when powered off during startup.
      cancelBoot?.();
      draw(0);
    }
  });
}

async function initWorkstation(stage) {
  const image = stage.querySelector(".hero__mark");
  const power = stage.querySelector(".hero__power");
  const moogle = stage.querySelector(".hero__moogle");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let svg;
  try {
    const response = await fetch(image.src);
    if (!response.ok) throw new Error("Could not load JW illustration");
    const source = await response.text();
    const root = new DOMParser().parseFromString(source, "image/svg+xml").documentElement;
    if (root.localName !== "svg" || !root.querySelector('[data-part="power-light"]'))
      throw new Error("Invalid JW illustration");
    root.querySelector("style")?.remove();
    svg = document.adoptNode(root);
    svg.setAttribute("class", "hero__art");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", image.alt);
    const parts = prepare(svg);
    const skipIntro = reduce.matches || !svg.animate || (location.hash && location.hash !== "#top");
    // Swap the inline mark for a matching first pose in one paint.
    const tracks = skipIntro ? [] : assembly(parts);
    if (!skipIntro) {
      for (const paint of tracks) paint(0);
      svg.classList.add("hero__motion");
      stage.classList.add("is-playing");
    }
    image.after(svg);
    stage.classList.add("has-art", "is-ready");

    setupPower(power, parts, reduce, image.src);
    if (skipIntro) {
      power.hidden = false;
      moogle.hidden = false;
      return;
    }

    let contactsReady = false;
    performance.mark("jw:assembly:start");
    play(intro.duration, reduce, elapsed => {
      const progress = elapsed / intro.duration;
      for (const paint of tracks) paint(progress);
      if (!contactsReady && progress >= intro.chair) {
        contactsReady = true;
        stage.classList.add("contacts-ready");
      }
      if (progress >= .69 && power.hidden) power.hidden = false;
      if (progress >= .94 && moogle.hidden) moogle.hidden = false;
    }, () => {
      svg.classList.remove("hero__motion");
      stage.classList.remove("is-playing");
      performance.mark("jw:assembly:end");
    });
  } catch (error) {
    svg?.remove();
    power.hidden = moogle.hidden = true;
    stage.classList.remove("has-art", "is-playing");
    stage.classList.add("is-ready");
    console.warn("Using the static JW illustration.", error);
  }
}

const stage = document.querySelector(".hero__stage");
if (stage) initWorkstation(stage);
