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

// The tower starts its own clock, independent of the page-load assembly.
function boot({ acer, spinner, wallpaper, veil, login }) {
  return [
    track(0, 1290, p => {
      fade(acer, ease(range(p, 0, .15)) * (1 - ease(range(p, .86, 1))));
      spinner.setAttribute("transform", `rotate(${p * 685 - 90})`);
      spinner.setAttribute("stroke-dasharray", `${8 + 44 * Math.sin(p * Math.PI * 2) ** 2} 100`);
    }),
    track(1390, 1750, p => fade(wallpaper, ease(p))),
    track(1650, 2060, p => fade(veil, ease(p))),
    track(1720, 2120, p => {
      fade(login, ease(p));
      move(login, 0, 3.5 * (1 - p) ** 3);
    }),
  ];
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
    ...cascade(parts),
    arrive(tower, 0.5, 0.69, 0, -125),
    arrive(monitor, 0.55, 0.74, 0, -125),
    arrive(keyboard, 0.65, 0.84, 0, -125),
    arrive(mouse, 0.69, 0.88, 0, -125),
    arrive(moogle, 0.72, 0.94, 0, -90),
    arrive(chair, 0.745, 0.97, -90, 90 / Math.sqrt(3)),
  ];
}

// Stop scheduling frames at rest. If the motion preference changes during
// either sequence, finish it immediately without changing the power state.
function play(duration, reduce, draw, complete, hurry) {
  let previous, frame, elapsed = 0;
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
    previous ??= now;
    elapsed += (now - previous) * (hurry?.() ? 6 : 1);
    previous = now;
    if (elapsed >= duration) return finish();
    draw(elapsed);
    frame = requestAnimationFrame(tick);
  }
  if (reduce.matches) return finish();
  draw(0);
  reduce.addEventListener("change", finish);
  window.addEventListener("pagehide", finish);
  frame = requestAnimationFrame(tick);
  return cancel;
}

// Align each native button with its part even when the stage has extra
// space above and below the artwork. CSS provides the minimum touch size.
function positionButton(button, part) {
  const box = part.getBBox();
  const view = part.ownerSVGElement.viewBox.baseVal;
  const scale = 100 / view.width;
  const centreY = box.y + box.height / 2 - view.y - view.height / 2;
  button.style.left = `${(box.x + box.width / 2 - view.x) * scale}%`;
  button.style.top = `calc(50% + ${centreY * scale}cqi)`;
  button.style.width = `${box.width * scale}%`;
  button.style.height = `${box.height * scale}cqi`;
}

function setupPower(button, parts, reduce) {
  positionButton(button, parts.tower);
  const tracks = boot(parts);
  const draw = elapsed => {
    for (const paint of tracks) paint(elapsed);
  };
  let powered = false;
  let cancelBoot;
  button.addEventListener("click", () => {
    powered = !powered;
    button.setAttribute("aria-label", powered ? "Turn off the PC" : "Turn on the PC");
    fade(parts["power-light"], powered ? 1 : 0);
    if (powered) {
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
  // On slow connections, show the static, powered-off desk while we wait.
  const fallback = setTimeout(() => stage.classList.add("is-ready"), 2200);
  let svg;
  try {
    const response = await fetch(image.src);
    if (!response.ok) throw new Error("Could not load JW illustration");
    const root = new DOMParser().parseFromString(await response.text(), "image/svg+xml").documentElement;
    if (root.localName !== "svg" || !root.querySelector('[data-part="power-light"]'))
      throw new Error("Invalid JW illustration");
    root.querySelector("style")?.remove();
    svg = document.adoptNode(root);
    svg.setAttribute("class", "hero__art");
    svg.setAttribute("aria-hidden", "true");
    image.after(svg);
    const parts = prepare(svg);
    setupPower(power, parts, reduce);
    positionButton(moogle, parts.plush);
    const skipIntro = reduce.matches || stage.classList.contains("is-ready") ||
      (location.hash && location.hash !== "#top");
    stage.classList.add("has-art", "is-ready");
    import("./chair-ride.js?v=public-picker").then(({ setupRide }) => setupRide(parts, reduce))
      .catch(error => console.warn("Keeping the desk chair in place.", error));
    if (skipIntro) {
      power.hidden = false;
      moogle.hidden = false;
      return;
    }

    const plate = parts.lower.firstElementChild;
    const tracks = assembly(parts);
    svg.classList.add("hero__motion");
    stage.classList.add("is-playing");
    performance.mark("jw:assembly:start");
    // If the visitor is already scrolling, finish assembling before the
    // chair leaves the viewport. The monitor keeps its own normal clock.
    play(3200, reduce, elapsed => {
      const progress = elapsed / 3200;
      for (const paint of tracks) paint(progress);
      if (power.hidden && progress >= .69) power.hidden = false;
      if (moogle.hidden && progress >= .94) moogle.hidden = false;
    }, () => {
      parts.lower.replaceChildren(plate);
      svg.classList.remove("hero__motion");
      stage.classList.remove("is-playing");
      performance.mark("jw:assembly:end");
      svg.dispatchEvent(new Event("assemblyend"));
    }, () => window.scrollY > 8 || svg.hasAttribute("data-ride-requested"));
  } catch (error) {
    svg?.remove();
    power.hidden = moogle.hidden = true;
    stage.classList.remove("has-art", "is-playing");
    stage.classList.add("is-ready");
    console.warn("Using the static JW illustration.", error);
  } finally {
    clearTimeout(fallback);
  }
}

const stage = document.querySelector(".hero__stage");
if (stage) initWorkstation(stage);
