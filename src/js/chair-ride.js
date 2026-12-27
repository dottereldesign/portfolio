import { createRollingChair } from "./rolling-chair.js";
import { createJamie } from "./jamie-figure.js";
import { inkStyles } from "./jamie-ink.js";

const mix = (a, b, t) => a + (b - a) * t;
const clamp = n => Math.min(1, Math.max(0, n));
const unit = (p, a, b) => clamp((p - a) / (b - a));
function ease(p, a, b) {
  const u = unit(p, a, b);
  return u * u * (3 - 2 * u);
}

// Ease into a steady rolling speed, then brake gently at the other end.
function roll(t) {
  if (t < .14) return t * t / (.28 * .86);
  if (t > .86) return 1 - roll(1 - t);
  return (t - .07) / .86;
}

function place(group, x, y, scale) {
  group.setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);
}

// Reserve a lane for the rider without changing line breaks or page height.
function makeRoom(element, box, left, right) {
  const inset = Math.max(0, left - box.left);
  const scale = Math.min(1, (right - box.left - inset) / box.width);
  return (amount, lift = 0) => {
    element.style.translate = amount || lift ? `${inset * amount}px ${-lift}px` : "";
    element.style.scale = amount ? String(mix(1, scale, amount)) : "";
  };
}

export function setupRide({ svg, chair }, reduce) {
  const hero = svg.closest(".hero");
  const content = hero.querySelector(".hero__content");
  const title = hero.querySelector(".hero__title");
  const availability = hero.querySelector(".eyebrow--availability");
  const intro = hero.querySelector(".hero__intro");
  const byline = intro.querySelector("strong");
  const frame = document.querySelector(".page-frame");
  const rail = document.querySelector(".hero__side-rail");
  const controls = document.querySelector(".jamie-picker");
  const layer = document.createElementNS(svg.namespaceURI, "svg");
  layer.classList.add("hero__ride");
  layer.setAttribute("aria-hidden", "true");
  const seat = createRollingChair(chair);
  let rider = createJamie(inkStyles[0]);
  layer.append(seat.group, rider.group);
  hero.append(layer);

  let layout, target = 0, progress = 0, frameId = 0, previousTime = 0, replayStart;
  let ready = !svg.classList.contains("hero__motion");

  function resetText() {
    for (const el of [title, intro, byline, availability]) {
      el.style.translate = "";
      el.style.scale = "";
    }
  }

  function measure() {
    resetText();
    const rect = el => el.getBoundingClientRect();
    const stage = rect(svg);
    const view = svg.viewBox.baseVal;
    const start = chair.firstElementChild.transform.baseVal.getItem(0).matrix;
    const zoom = Math.min(stage.width / view.width, stage.height / view.height);
    const startX = stage.x + stage.width / 2 + (start.e - view.x - view.width / 2) * zoom;
    const startY = stage.y + scrollY + stage.height / 2 + (start.f - view.y - view.height / 2) * zoom;
    const stacked = getComputedStyle(content).display === "flex";
    const inside = innerWidth > 1024 ? rect(rail).right : rect(frame).left + 1;
    const edge = inside + 8;
    const right = stacked ? rect(frame).right - 9 : stage.left - 8;
    const name = rect(intro.querySelector(".hero__name"));
    const roles = rect(title);
    const s = stacked ? Math.max(.53, Math.min(1.08, innerWidth / 550, roles.height / 200))
      : Math.max(.54, Math.min(1.15, innerWidth / 1420));
    // The projected leftmost edge of the fully turned backrest is -51.6.
    const lane = edge + 51.6 * s;
    const parkX = Math.max(lane, name.left - 68 * s - 10);
    const parkY = name.bottom + scrollY + (stacked ? -26 : 39) * s;
    const pickupY = parkY - (stacked ? 32 : 37) * s;
    const clearance = parkX + 62 * s + 8;
    const bylineBox = { left: name.left, width: rect(intro.querySelector(".hero__location")).right - name.left };
    byline.style.transformOrigin = `${name.left - rect(byline).left}px center`;
    const fitTitle = makeRoom(title, roles, clearance, right);
    const fitIntro = stacked ? makeRoom(byline, bylineBox, clearance, right)
      : makeRoom(intro, rect(intro), clearance, right);
    // In two columns the workstation is level with the copy. Route the
    // casters through the gap above the byline before turning down to it.
    const crossing = pickupY - (name.top + scrollY) + 28 * s;
    const lift = Math.max(0, roles.bottom + scrollY - pickupY + crossing + 145 * s);
    const availableY = rect(availability).top + scrollY;
    const startWalk = stacked ? Math.max(.22, Math.min(.38,
      .78 * (.07 + .86 * (availableY - startY) / (pickupY - startY)))) : .34;
    function route(p) {
      const turn = ease(p, 0, stacked ? .31 : .44);
      const coast = ease(p, .76, 1);
      const push = stacked ? turn : ease(p, .06, .745);
      const down = roll(unit(p, 0, .795));
      const bypass = ease(p, .08, .26) - ease(p, .595, .775);
      const x = mix(startX, lane, push) + (parkX - lane) * coast;
      const y = (stacked ? mix(startY, pickupY, down + .09 * Math.sin(Math.PI * down) * ease(p, .25, .505))
        : mix(startY, pickupY, ease(p, 0, .29)) - crossing * bypass) + (parkY - pickupY) * coast;
      return { x, y, turn, scale: mix(zoom, s, turn) };
    }

    // Integrate caster travel along the curved path once per layout. The
    // wheel angle is then deterministic even after a fast reverse scroll.
    const lengths = [0];
    let previous = route(0);
    for (let i = 1; i <= 100; i++) {
      const point = route(i / 100);
      lengths.push(lengths[i - 1] + Math.hypot(point.x - previous.x, point.y - previous.y) / point.scale);
      previous = point;
    }
    function distance(p) {
      const i = Math.min(99, Math.floor(p * 100));
      return mix(lengths[i], lengths[i + 1], p * 100 - i);
    }
    // Keep the seated pose in view for a beat even on short displays.
    const travel = Math.max(100, Math.min(parkY - 100 - 155 * s,
      Math.max(parkY * .45, parkY - innerHeight * .45)));
    layer.style.clipPath = `inset(0 0 0 ${inside}px)`;
    return { stacked, s, lane, pickupY, route, distance, startWalk, travel, fitTitle, fitIntro, lift };
  }

  function paint(p) {
    if (p === 0) {
      chair.style.visibility = "";
      layer.style.display = "none";
      resetText();
      return;
    }
    chair.style.visibility = "hidden";
    layer.style.display = "block";
    const { stacked, s, lane, pickupY, route, distance, startWalk, fitTitle, fitIntro, lift } = layout;
    const { x, y, turn, scale } = route(p);
    const impact = 4.8 * (ease(p, .763, .805) - ease(p, .805, .87))
      + 1.1 * (ease(p, .87, .907) - ease(p, .907, .965));
    place(seat.group, x, y, scale);
    seat.draw(turn, distance(p), impact);

    const clear = ease(p, .15, .42);
    const rise = stacked ? 0 : lift * ease(p, .02, .25) * (1 - ease(p, .605, 1));
    fitTitle(clear, rise);
    fitIntro(clear);
    if (!stacked) availability.style.translate = `0 ${-rise}px`;

    rider.group.style.display = p <= startWalk ? "none" : "";
    if (p <= startWalk) return;
    const walk = roll(unit(p, startWalk, .66));
    const pivot = ease(p, .535, .708);
    const glance = ease(p, .545, .651) - ease(p, .651, .755);
    const sit = ease(p, .655, .797) ** 1.6;
    const nod = ease(p, .761, .825) - ease(p, .825, .938);
    const stepX = mix(lane - 98 * s, lane + 14 * s, walk);
    const hipX = mix(stepX, x, sit);
    const floor = mix(pickupY - 11 * s, y, sit);
    place(rider.group, hipX, floor, s);
    rider.draw(walk, pivot, glance, sit, impact, nod);
  }

  // Scroll drives both directions. Smooth coarse mouse wheel increments in
  // elapsed time, then stop requesting frames completely when at rest.
  function tick(now) {
    frameId = 0;
    if (replayStart != null) {
      progress = target = unit(now - replayStart, 0, 3500);
      window.scrollTo({ top: progress * layout.travel, behavior: "instant" });
      if (progress === 1) replayStart = null;
    } else {
      const dt = Math.max(0, Math.min(48, now - previousTime));
      const delta = target - progress;
      const speed = 1 / 815 + Math.max(0, Math.abs(delta) - .25) / 165;
      const step = Math.min(dt * speed, Math.abs(delta) * (1 - Math.exp(-dt / 66)));
      progress = Math.abs(delta) < .0005 ? target : progress + Math.sign(delta) * step;
    }
    previousTime = now;
    paint(progress);
    if (progress !== target || replayStart != null) frameId = requestAnimationFrame(tick);
  }

  function requestTick() {
    if (frameId || !ready) return;
    previousTime = performance.now();
    frameId = requestAnimationFrame(tick);
  }

  function scroll() {
    if (replayStart != null || reduce.matches) return;
    target = clamp(scrollY / layout.travel);
    if (target !== progress) requestTick();
  }

  function resize() {
    layout = measure();
    if (replayStart == null) progress = target = reduce.matches ? 0 : clamp(scrollY / layout.travel);
    paint(ready ? progress : 0);
  }

  function stopPreview() {
    if (replayStart == null) return;
    replayStart = null;
    scroll();
  }

  function replay() {
    if (reduce.matches) {
      progress = target = progress ? 0 : 1;
      paint(progress);
      return;
    }
    if (!ready) svg.setAttribute("data-ride-requested", "");
    replayStart = performance.now();
    requestTick();
  }

  function assembled() {
    ready = true;
    svg.removeAttribute("data-ride-requested");
    layout = measure();
    if (replayStart != null) replayStart = performance.now();
    scroll();
    requestTick();
  }

  if (!ready) svg.addEventListener("assemblyend", assembled, { once: true });
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(content);
  observer.observe(svg);
  window.addEventListener("scroll", scroll, { passive: true });
  reduce.addEventListener("change", () => {
    stopPreview();
    resize();
  });
  const url = new URL(location.href);
  if (["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) || url.searchParams.has("jamie")) {
    setupPreview(controls, replay, stopPreview, (style, manual) => {
      const next = createJamie(style);
      rider.group.replaceWith(next.group);
      rider = next;
      paint(ready ? progress : 0);
      if (manual && replayStart == null && (progress < .78 || (!reduce.matches && scrollY > layout.travel + 60))) replay();
    });
  }
}

async function setupPreview(controls, replay, stopPreview, selectStyle) {
  const { popStyles } = await import("./jamie-pop.js");
  const styles = [...inkStyles, ...popStyles];
  const select = controls.querySelector("select");
  const display = controls.querySelector("output");
  styles.forEach(({ name }, index) =>
    select.add(new Option(`${String(index + 1).padStart(2, "0")} ${name}`, String(index + 1))));
  function selectAt(index, manual = true) {
    select.selectedIndex = (index + styles.length) % styles.length;
    const style = styles[select.selectedIndex];
    display.value = String(select.selectedIndex + 1).padStart(2, "0");
    display.dataset.name = style.name;
    if (manual) {
      const url = new URL(location.href);
      url.searchParams.set("jamie", select.value);
      history.replaceState(history.state, "", url);
    }
    selectStyle(style, manual);
  }
  select.value = new URLSearchParams(location.search).get("jamie") || "1";
  selectAt(Math.max(0, select.selectedIndex), false);
  select.addEventListener("change", () => selectAt(select.selectedIndex));
  for (const button of controls.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => selectAt(select.selectedIndex + Number(button.dataset.step)));
  }
  controls.querySelector(".jamie-picker__replay").addEventListener("click", replay);
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    window.addEventListener(type, e => {
      if (!controls.contains(e.target)) stopPreview();
    }, { passive: true });
  }
  controls.hidden = false;
}
