// 1,000 units across the JW. The disc and ring match the static CSS backdrop.
const radius = 560;
const orbit = 606;
const fill = "var(--eclipse-fill)";
const sweep = (time, start, end) => {
  const t = Math.max(0, Math.min(1, (time - start) / (end - start)));
  return t * t * (3 - 2 * t);
};

function shape(parent, tag, attributes) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  parent.append(node);
  return node;
}

// The moving strokes hand off to the hairline as their tips meet.
function traceRing(svg, segments, tips = false) {
  const ring = shape(svg, "circle", {
    r: orbit, fill: "none", stroke: "var(--line)", "vector-effect": "non-scaling-stroke",
  });
  const arc = 360 / segments;
  const track = shape(svg, "g", {});
  const stroke = shape(track, "circle", {
    r: orbit, pathLength: 360, fill: "none", stroke: "var(--ink)", "stroke-width": 4, opacity: 0.58,
  });
  const beads = tips ? Array.from({ length: segments }, () =>
    shape(track, "circle", { cx: orbit, r: 10, fill: "var(--ink)" })) : [];

  return (time, progress, angle) => {
    const settled = sweep(time, 0.7, 0.98);
    ring.setAttribute("opacity", settled);
    track.setAttribute("transform", `rotate(${angle})`);
    track.setAttribute("opacity", sweep(time, 0, 0.1) * (1 - settled));
    stroke.setAttribute("stroke-dasharray", `${arc * progress} ${arc * (1 - progress)}`);
    beads.forEach((bead, index) => bead.setAttribute("transform", `rotate(${arc * (index + progress)})`));
  };
}

function lunarSweep(disc, svg) {
  const moon = shape(disc, "path", { transform: "rotate(-28)" });
  const ring = traceRing(svg, 1, true);
  return time => {
    // Slide a curved terminator across the disc, leaving a crescent behind.
    const x = 2 * radius * sweep(time, 0.045, 0.82);
    moon.setAttribute("d", `M${x} -560a560 560 0 0 0 0 1120H-570V-560Z`);
    ring(time, sweep(time, 0, 0.86), -135);
  };
}

function shutters(disc, svg) {
  const slats = shape(disc, "g", { transform: "rotate(30)" });
  // Overlap adjacent edges so anti-aliasing leaves no seams on small screens.
  const strips = Array.from({ length: 10 }, (_, index) =>
    shape(slats, "rect", { y: -564 + index * 112, width: 1122, height: 120 }));
  const ring = traceRing(svg, 2, true);
  return time => {
    strips.forEach((strip, i) => {
      const offset = i * 0.052;
      const distance = 1 - sweep(time, offset, offset + 0.39);
      strip.setAttribute("x", -561 + (i % 2 ? 1122 : -1122) * distance);
    });
    ring(time, sweep(time, 0.06, 0.88), -150);
  };
}

function grooves(disc, svg) {
  const bands = Array.from({ length: 7 }, (_, i) =>
    shape(disc, "circle", { r: 520 - 80 * i, fill: "none", stroke: fill }));
  const ring = traceRing(svg, 36);
  return time => {
    bands.forEach((band, i) => {
      const start = 0.08 * i;
      band.setAttribute("stroke-width", 88 * sweep(time, start, start + 0.38));
    });
    const p = sweep(time, 0, 0.88);
    ring(time, p, 45 * p);
  };
}

function iris(disc, svg) {
  // Eight equal sectors open in step with the eight arcs around the rim.
  const blades = shape(disc, "circle", {
    r: 280, pathLength: 360, fill: "none", stroke: fill, "stroke-width": 560,
  });
  const ring = traceRing(svg, 8);
  return time => {
    const p = sweep(time, 0.03, 0.8);
    const angle = -120 + 120 * sweep(time, 0, 0.92);
    blades.setAttribute("stroke-dasharray", `${45 * p} ${45 * (1 - p)}`);
    blades.setAttribute("transform", `rotate(${angle})`);
    ring(time, sweep(time, 0.09, 0.9), -angle);
  };
}

function horizon(disc, svg) {
  const sun = shape(disc, "g", {});
  shape(sun, "rect", { x: -560, width: 1120, height: 1122 });
  for (const [y, height] of [[-175, 6], [-136, 13], [-96, 24], [-52, 37]]) {
    shape(sun, "rect", { x: -560, y, width: 1120, height });
  }
  const ring = traceRing(svg, 1);
  return time => {
    const y = 740 - 1301 * sweep(time, 0.02, 0.88);
    sun.setAttribute("transform", `translate(0 ${y})`);
    const p = sweep(time, 0, 0.87);
    ring(time, p, 90 - 180 * p);
  };
}

export const effects = [
  { name: "Lunar sweep", draw: lunarSweep },
  { name: "Shutters", draw: shutters },
  { name: "Grooves", draw: grooves },
  { name: "Iris", draw: iris },
  { name: "Horizon", draw: horizon },
];

export function playEclipse(stage, effect) {
  const svg = shape(stage, "svg", {
    class: "eclipse-motion", viewBox: "-605 -605 1210 1210", "aria-hidden": "true",
  });
  const clip = shape(svg, "clipPath", { id: "eclipse-disc" });
  shape(clip, "circle", { r: radius });
  const disc = shape(svg, "g", { "clip-path": "url(#eclipse-disc)" });
  const draw = effect.draw(disc, svg);
  let frame;
  let start;
  function stop() {
    cancelAnimationFrame(frame);
    svg.remove();
  }
  function tick(now) {
    start ??= now;
    const time = (now - start) / 2250;
    if (time >= 1) return stop();
    draw(time);
    frame = requestAnimationFrame(tick);
  }
  draw(0);
  frame = requestAnimationFrame(tick);
  return stop;
}
