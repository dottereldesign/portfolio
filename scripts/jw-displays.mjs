import { monitorScreen } from "./jw-monitor.mjs";

const n = x => +x.toFixed(3);
const k = 1 / Math.sqrt(3);
const path = (d, fill, stroke = "inherit", weight = .9) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none"/>`;

function stand(p) {
  const ry = n(18 * k);
  const foot = `M-18 0a18 ${ry} 0 1 0 36 0a18 ${ry} 0 1 0 -36 0Z`;
  return path(`M-18 -2V0a18 ${ry} 0 0 0 36 0V-2Z`, p.side)
    + `<g transform="translate(0 -2)">${path(foot, p.shell)}
      ${path("M-5 -34H5V0L0 2.89L-5 0Z", p.side)}
      ${path("M-5 -34H0V2.89L-5 0Z", p.shell)}
    </g>`;
}

// Work in the glass's 100 × 50 coordinates. The 21:9 panel faces the
// keyboard. Moving a point toward the chair moves it left AND down.
// After the desk shear, one unit of depth needs 7/6 vertical units here.
const depthScale = (21 / 9) * (50 / 100);
const bend = 4.5 / (50 * 50);
const point = (x, y, depth = bend * x * x) =>
  `${n(50 + x - depth)} ${n(y + depth * depthScale)}`;

// A quadratic with the same bend for every edge of the enclosure.
// The off-curve control point of a symmetric span has opposite depth.
function arc(to, y, depth = 0) {
  const sag = bend * to * to;
  return `Q${point(0, y, -sag - depth)} ${point(to, y, sag - depth)}`;
}

function outline(half, top, bottom, r) {
  const w = half - r;
  return `M${point(-half, top + r)}Q${point(-half, top)} ${point(-w, top)}`
    + arc(w, top) + `Q${point(half, top)} ${point(half, top + r)}`
    + `L${point(half, bottom - r)}Q${point(half, bottom)} ${point(w, bottom)}`
    + arc(-w, bottom) + `Q${point(-half, bottom)} ${point(-half, bottom - r)}Z`;
}

function panel(p) {
  const half = 51.7, top = -1.7, bottom = 53.1, r = 2.6, depth = 2.8;
  const front = outline(half, top, bottom, r);
  // The exposed rim starts and ends where the rounded corners are
  // tangent to the direction of extrusion. This keeps the tips flush.
  const w = half - r;
  const t = 1 / (1 + depthScale);
  const back = (x, y) => point(x, y, bend * x * x - depth);
  const tip = (sign, y, offset = 0) => point(
    sign * (half - r * t * t), y - sign * r * (1 - t) ** 2,
    bend * (half ** 2 + (w ** 2 - half ** 2) * t * t) - offset
  );
  const shell = `M${tip(-1, top)}L${tip(-1, top, depth)}`
    + `Q${back(-half + r*t, top)} ${back(-w, top)}${arc(w, top, depth)}`
    + `Q${back(half, top)} ${back(half, top+r)}L${point(half, top+r)}Z`;
  const side = `M${point(half, top+r)}L${back(half, top+r)}L${back(half, bottom-r)}`
    + `Q${back(half, bottom-r*(1-t))} ${tip(1, bottom, depth)}L${tip(1, bottom)}Z`;
  return path(shell, p.shell) + path(side, p.side)
    + path(front, p.ink)
    + path(outline(50.9, 50.4, 52.7, 1.1), p.shell, "none")
    + dot(50, 51.55, .58, p.trim);
}

// Align a small group of icons with the glass at its own longitude.
function tangent(x) {
  const slope = 2 * bend * (x - 50);
  return `translate(${point(x - 50, 0)}) matrix(${n(1-slope)} ${n(slope*depthScale)} 0 1 0 0) translate(${-x} 0)`;
}

export function display(p, project, design, mark) {
  const u = 113, v = 110, width = 116;
  const sx = width / 100, sy = sx * 2 * k / depthScale;
  const origin = project(u, v - width / 2, 84.5);
  return `<g transform="translate(${project(u + 8, v)})">${stand(p)}</g>
    <g transform="matrix(${sx} ${n(sx*k)} 0 ${n(sy)} ${origin})">
      ${panel(p)}
      <clipPath id="jw-ultrawide"><path d="${outline(50, 0, 50, 1.5)}"/></clipPath>
      <g clip-path="url(#jw-ultrawide)">
        <g data-part="screen">${monitorScreen(design, mark, tangent)}</g>
      </g>
    </g>`;
}
