// Draw controls in each panel's own plane. The near, bottom-left corner
// of each case is the origin on the J. Dimensions are projected SVG units.
const k = 1 / Math.sqrt(3);
const n = x => +x.toFixed(2);
const group = (transform, svg) => `<g transform="${transform}">${svg}</g>`;
const at = (x, y, svg) => group(`translate(${x} ${y})`, svg);
const tint = (opacity, svg) => `<g opacity="${opacity}">${svg}</g>`;
const path = (d, fill, stroke = "inherit", weight = 1) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`;
const line = (d, colour, weight = 1.4) => path(d, "none", colour, weight);
const dot = (x, y, r, fill, stroke = "inherit") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
const panel = (x, y, w, h, r, fill, stroke = "inherit") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;


// Project a rounded footprint, splitting its visible corner at the tangent
// so that the side shade follows the curve of the lid and base precisely.
function enclosure(w, d, h, r, [front, side, lid], fascia = "", wall = "", top = "") {
  const mid = n(w * k), near = n((w - r) * k), corner = n((w - r / 2) * k);
  const far = n((w - d) * k), edge = w + d - r / 2;
  const right = `M${w} ${corner}Q${w + r / 2} ${corner} ${w + r} ${near}L${w + d - r} ${n((w - d + r) * k)}Q${edge} ${n((w - d + r / 2) * k)} ${edge} ${far}v-${h}L${w} ${-h}Z`;
  const left = `M${r / 2} 0Q${r / 2} ${n(r * k / 2)} ${r} ${n(r * k)}L${w - r} ${near}Q${w - r / 2} ${corner} ${w} ${corner}V${-h}H${r / 2}Z`;
  const cap = `M0 ${r}Q0 0 ${r} 0H${w - r}Q${w} 0 ${w} ${r}V${d - r}Q${w} ${d} ${w - r} ${d}H${r}Q0 ${d} 0 ${d - r}Z`;
  return path(right, side) + path(left, front) +
    group(`matrix(1 .57735 -1 .57735 ${d} ${n(-h - d * k)})`, path(cap, lid) + top) +
    group(`matrix(1 .57735 0 1 0 ${-h})`, fascia) +
    group(`matrix(1 -.57735 0 1 ${w} ${n(mid - h)})`, wall);
}

// A recessed foot and the vents share the body's projection. Keep the
// power indicator small enough to be the only coloured point on a panel.
function plinth(w, d, radius, p) {
  return at(4, 0, enclosure(w - 4, d - 4, 5, radius, [p.dark, p.ink, p.dark]));
}

const light = (x, y, p) => dot(x, y, 1.4, p.pop, p.dark);

function form(p) {
  // A continuous pale shell, with the exhaust opening low on its side.
  return plinth(33, 37, 9, p) +
    at(0, -4, enclosure(33, 37, 49, 11, [p.shell, p.side, p.paper],
      line("M10 38h4m3 0h4", p.dark, 1.8) + light(25, 38, p),
      line("M12 34H25M12 37H25M12 40H25", p.accent, 1.3)));
}

function slate(p) {
  // Recessed mesh behind a narrow aluminium surround.
  const mesh = Array.from({ length: 10 }, (_, i) => `M7 ${20 + i * 4}h13`).join("");
  return enclosure(27, 40, 65, 3, [p.shell, p.side, p.shell],
    panel(4, 16, 19, 44, 2.5, p.dark) + line(mesh, p.side, 1.6) +
    line("M6 9h5", p.ink, 2) + light(20, 9, p),
    line("M34 5v54", p.dark, .9) + line("M30 12v9", p.dark, 2),
    line("M6 8H21", p.side, 1.4));
}

function linen(p) {
  // The two directions of the weave are low contrast to avoid moiré.
  const weave = Array.from({ length: 7 }, (_, i) => `M${9 + i * 3} 6v20`).join("");
  return plinth(36, 38, 6, p) +
    at(0, -3, enclosure(36, 38, 35, 7, [p.shell, p.side, p.paper],
      panel(6, 4, 26, 24, 5, p.side, p.trim) +
      line(weave, p.trim, .9) +
      tint(.58, line("M8 9h22M8 13h22M8 17h22M8 21h22M8 25h22", p.shell, .9)) +
      dot(23.5, 17, 4.5, p.shell, p.accent) + light(23.5, 17, p),
      line("M9 22h6m3 0h6", p.dark, 1.8)));
}

function alloy(p) {
  // Squat workstation, ports cut straight into the milled front panel.
  return plinth(38, 38, 7, p) +
    at(0, -4, enclosure(38, 38, 21, 8, [p.shell, p.side, p.paper],
      line("M7 12h5m3 0h5", p.ink, 1.8) + dot(24, 12, 1.25, p.dark) + light(30, 12, p),
      line("M17 15h13M17 12h13", p.accent, 1.2)));
}

function moss(p) {
  // Two discreet runners elevate the cabinet for a bottom air intake.
  const runner = x => at(x, n(x * k), enclosure(3, 33, 6, 1, [p.dark, p.dark, p.dark]));
  return runner(4) + runner(20) +
    at(0, -4, enclosure(27, 36, 52, 6, [p.shell, p.side, p.trim],
      dot(13.5, 12, 4, p.trim, p.accent) + light(13.5, 12, p) +
      line("M10 45h7", p.dark, 1.8),
      line("M28 9v34", p.accent, 1),
      line("M9 10v16M13.5 10v16M18 10v16", p.side, 1.6)));
}

function carbon(p) {
  // A narrow upright blade in a low, wider docking foot.
  const dock = enclosure(32, 39, 5, 3, [p.side, p.dark, p.shell]);
  const blade = enclosure(18, 37, 65, 2, [p.dark, p.side, p.shell],
    line("M9 9V20", p.ink, 2.7) + light(9, 55, p),
    line("M10 9v10M14 9v10M18 9v10M22 9v10M26 9v10", p.ink, 1.6) +
    line("M32 6V60", p.ink, .9));
  return dock + at(8, n(6 * k - 5), blade);
}

function oak(p) {
  // Bent veneer wraps the top and sides, framing the dark recessed face.
  return enclosure(32, 37, 56, 6, [p.shell, p.side, p.trim],
    panel(4, 4, 24, 47, 4.5, p.dark) + light(11, 12, p) +
    line("M15 12H22", p.trim, 1.4) +
    line("M10 39H22M10 43H22", p.ink, 1.8),
    tint(.54, line("M9 6Q12 21 9 50M16 8Q13 23 16 37M22 18Q25 31 22 50M29 6Q27 18 29 37", p.accent, .9)),
    line("M8 6V30M15 6V30M22 6V30", p.shell, .9));
}

function mist(p) {
  // A single translucent side panel reveals a faint circular intake.
  const inside = panel(5, 6, 22, 29, 6, p.side, p.accent) +
    dot(16, 20.5, 9, p.accent, "none") + dot(16, 20.5, 5, p.side, "none");
  return enclosure(34, 35, 42, 9, [p.shell, p.trim, p.paper],
    line("M9 31h10", p.dark, 1.8) + light(24, 31, p),
    inside + tint(.5, panel(5, 6, 22, 29, 6, p.shell, "none")) +
    line("M8 21v-7q0 -5 5 -5h6", p.paper, 1.3));
}

function clay(p) {
  // The roof and the visible edge of the base are matching ellipses.
  const oval = (rx, ry, fill, stroke) =>
    `<ellipse cy="-48" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}"/>`;
  return at(35, 0,
    path("M-24 -48V0A24 14 0 0 0 24 0V-48Z", p.shell) +
    path("M3 -46V13.8A24 14 0 0 0 24 0V-48Z", p.side) +
    oval(24, 14, p.trim, p.ink) + oval(16, 9, p.accent, p.accent) +
    oval(13, 7, p.dark, "none") + oval(8.5, 4.5, p.accent, "none") +
    line("M-16 -7L-9 -5", p.dark, 1.8) + light(-12, -23, p));
}

function ink(p) {
  // Flush graphite spine under a single white folded outer panel.
  return enclosure(30, 38, 62, 2, [p.shell, p.side, p.paper],
    path("M20 0H28V62H20Z", p.dark, "none") +
    line("M24 9v7", p.ink, 2.5) + dot(24, 53, 1.3, p.pop, "none"),
    line("M32 6V56", p.trim, .9),
    path("M20 0H28V38H20Z", p.dark, "none"));
}

const towers = [form, slate, linen, alloy, moss, carbon, oak, mist, clay, ink];

export function tower(p) {
  return towers[p.id - 1](p);
}
