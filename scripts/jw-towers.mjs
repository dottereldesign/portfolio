// Draw controls in each panel's own plane. The near, bottom-left corner
// of each case is the origin on the J. Dimensions are projected SVG units.
const k = 1 / Math.sqrt(3);
const n = x => +x.toFixed(2);
const group = (transform, svg) => `<g transform="${transform}">${svg}</g>`;
const at = (x, y, svg) => group(`translate(${x} ${y})`, svg);
const path = (d, fill, stroke = "inherit", weight = 1) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`;
const line = (d, colour, weight = 1.4) => path(d, "none", colour, weight);
const dot = (x, y, r, fill, stroke = "inherit") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
const panel = (x, y, w, h, r, fill, stroke = "inherit") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");

// Project a rounded footprint, splitting its visible corner at the tangent
// so that the side shade follows the curve of the lid and base precisely.
function enclosure(w, d, h, r, [front, side, lid], fascia, wall, top) {
  const mid = n(w * k), near = n((w - r) * k), corner = n((w - r / 2) * k);
  const far = n((w - d) * k), edge = w + d - r / 2;
  const right = `M${w} ${corner}Q${w + r / 2} ${corner} ${w + r} ${near}L${w + d - r} ${n((w - d + r) * k)}Q${edge} ${n((w - d + r / 2) * k)} ${edge} ${far}v-${h}L${w} ${n(far - h)}Z`;
  const left = `M${r / 2} 0Q${r / 2} ${n(r * k / 2)} ${r} ${n(r * k)}L${w - r} ${near}Q${w - r / 2} ${corner} ${w} ${corner}V${-h}H${r / 2}Z`;
  const cap = `M0 ${r}Q0 0 ${r} 0H${w - r}Q${w} 0 ${w} ${r}V${d - r}Q${w} ${d} ${w - r} ${d}H${r}Q0 ${d} 0 ${d - r}Z`;
  return path(right, side) + path(left, front) +
    group(`matrix(1 .57735 -1 .57735 ${d} ${n(-h - d * k)})`, path(cap, lid) + top) +
    group(`matrix(1 .57735 0 1 0 ${-h})`, fascia) +
    group(`matrix(1 -.57735 0 1 ${w} ${n(mid - h)})`, wall);
}

function fan(x, y, r, blade, hub, p) {
  const fins = repeat(5, i => group(`rotate(${72 * i})`,
    path("M-1 -1Q-6 -6 -2 -9Q2 -10 5 -7Q0 -7 1 0Z", blade, "none")));
  return group(`translate(${x} ${y}) scale(${n(r / 12)})`,
    dot(0, 0, 12, p.dark) + fins + dot(0, 0, 3.5, hub));
}

const ports = (x, y, p) => at(x, y,
  panel(0, 0, 5, 2.4, .7, p.dark) + line("M1 1h2.5", p.paper, .65) + dot(9, 1.2, 1.35, p.pop));
const foot = (x, y, p) => at(x, y, panel(-3, -6, 6, 6, 1.4, p.dark));

function studio(p) {
  // A pair of exchangeable drive sleds over a blue air intake.
  const sled = y => panel(5, y, 22, 6, 1.6, p.paper) +
    line(`M8 ${y + 3}h11`, p.ink, 1.7) + dot(23, y + 3, 1.45, p.pop);
  return enclosure(32, 38, 64, 4, [p.shell, p.side, p.paper],
    panel(4, 5, 24, 11, 3, p.trim) + dot(10, 10.5, 3.2, p.accent) +
    ports(15, 9, p) + sled(20) + sled(28) +
    panel(4, 38, 24, 21, 3, p.trim) + line("M9 43H23M9 48H23M9 53H23", p.dark, 2.5),
    panel(4, 5, 30, 54, 3, p.shell) + dot(19, 24, 13, p.accent) +
    fan(19, 24, 10.5, p.trim, p.pop, p) + line("M11 45H27M11 50H27", p.dark, 2.3) +
    line("M8 10v.1M30 10v.1M8 54v.1M30 54v.1", p.ink, 1.9),
    panel(6, 6, 20, 15, 3, p.shell) + line("M10 10H22M10 13.5H22M10 17H22", p.side, 1.8) +
    panel(6, 29, 7, 3, 1, p.accent));
}

function arcade(p) {
  // Low coin door and raised marquee echo the stepped silhouette of a cabinet.
  const base = enclosure(32, 38, 42, 3, [p.shell, p.side, p.shell],
    panel(5, 7, 22, 29, 2, p.dark) + panel(9, 11, 14, 7, 1, p.trim) +
    line("M13 14.5H19", p.ink, 2.1) + ports(11, 23, p) + line("M11 31H21", p.paper, 1),
    path("M17 4L7 21H16L10 36L31 15H22L30 4Z", p.accent) +
    line("M4 31v4M32 27v8", p.pop, 2), "");
  const neck = at(5, -44.89, enclosure(32, 33, 18, 3, [p.dark, p.side, p.shell],
    panel(4, 6, 24, 10, 2, p.ink) + line("M9 9L12 11L9 13M15 9L18 11L15 13", p.pop, 1.7) +
    dot(24, 11, 1.6, p.trim), line("M9 6H25M9 11H25", p.ink, 2.2), ""));
  const hood = at(0, -60, enclosure(32, 38, 10, 4, [p.trim, p.trim, p.trim],
    line("M7 5H25", p.paper, 1.6), "", panel(5, 6, 22, 19, 3, p.dark) +
    line("M10 11H22M10 15H22M10 19H22", p.side, 2) + dot(9, 31, 2, p.accent)));
  return base + neck + hood;
}

function matcha(p) {
  const slats = repeat(5, i => panel(n(4 + i * 4.6), 18, 3.4, 42, 1.6, p.trim));
  return foot(6, 4, p) + foot(29, 15.5, p) + foot(59, -2, p) +
    at(0, -3, enclosure(30, 39, 64, 4, [p.dark, p.side, p.shell],
      panel(3, 4, 24, 11, 2.5, p.shell) + dot(9, 9.5, 3.25, p.accent) + ports(15, 8, p) + slats,
      panel(4, 5, 31, 54, 3.5, p.shell) +
      path("M20 34Q6 34 10 18Q23 22 20 34Z", p.side) +
      path("M20 30Q17 17 30 14Q32 25 20 30Z", p.dark) +
      line("M20 39V28M11 46H28M11 51H28", p.dark, 1.9),
      line("M8 10H22M8 15H22M8 20H22M8 25H22M8 30H22", p.side, 2.3)));
}

function jelly(p) {
  const shell = enclosure(36, 38, 54, 9, [p.shell, p.side, p.paper],
    panel(6, 8, 24, 38, 12, p.side) + dot(18, 20, 8, p.trim) + dot(18, 20, 4, p.accent) +
    line("M16 19l2 -2", p.paper, 1.6) + ports(13, 34, p),
    panel(6, 6, 27, 42, 12, p.shell) + fan(19.5, 27, 11, p.trim, p.pop, p) +
    `<path d="M8 22V18Q8 8 19 8H24L8 34Z" fill="${p.paper}" stroke="none" opacity=".38"/>` +
    line("M11 17Q12 11 17 11M23 44Q28 42 29 37", p.paper, 2.2),
    panel(6, 7, 24, 23, 8, p.shell) + line("M9 25Q11 29 16 28", p.paper, 2));
  const handle = "M26 -53L26 -59Q26 -65 33 -69L41 -73Q48 -77 48 -70V-65.5";
  return shell + line(handle, p.ink, 7.2) + line(handle, p.trim, 5) +
    line("M27 -61Q28 -65 34 -68", p.paper, 1.3);
}

function lunar(p) {
  return enclosure(31, 40, 70, 6, [p.shell, p.side, p.paper],
    panel(6, 6, 19, 12, 5, p.dark) + dot(12, 12, 3, p.accent) + line("M18 12h3", p.pop, 2.4) +
    panel(6, 23, 19, 32, 8, p.trim) + line("M12 31V47M19 31V47", p.dark, 3.8) +
    line("M12 32V44M19 32V44", p.pop, 1.2) + ports(10, 60, p),
    panel(5, 6, 30, 58, 6, p.shell) +
    path("M5 20H35V37H5Z", p.accent) + dot(20, 28, 12, p.dark) + dot(20, 28, 9, p.trim) +
    dot(20, 28, 5, p.pop) + line("M14 25Q15 22 19 22", p.paper, 2.1) +
    line("M10 49h20M10 54h20", p.side, 2) + line("M15 11h10", p.ink, 1.5),
    panel(7, 6, 17, 27, 6, p.side) + panel(10, 9, 11, 21, 4, p.dark) +
    line("M15.5 13v7", p.pop, 2.8) + dot(15.5, 25, 2, p.accent));
}

function sunset(p) {
  const sun = path("M5 35A14 14 0 0 1 33 35Z", p.accent) +
    line("M7 40H31M11 45H27M15 50H23", p.accent, 2.8);
  return foot(9, 5, p) + foot(32, 17, p) + foot(62, 1, p) +
    at(0, -4, enclosure(34, 38, 56, 8, [p.shell, p.side, p.accent],
      panel(6, 6, 22, 44, 9, p.trim) + dot(17, 18, 7.6, p.accent) + dot(17, 18, 4.2, p.pop) +
      line("M11 31H23M11 35H23", p.dark, 2) + ports(12, 41, p),
      sun + line("M19 10V15M8 14L11 18M30 14L27 18", p.accent, 2.4),
      panel(7, 7, 20, 24, 7, p.shell) + line("M12 13H22M12 19H22M12 25H22", p.dark, 2)));
}

function hiFi(p) {
  const amp = enclosure(36, 38, 41, 3, [p.trim, p.dark, p.side],
    panel(4, 5, 28, 30, 3, p.dark) + dot(18, 20, 11.5, p.ink) + dot(18, 20, 8, p.accent) +
    dot(18, 20, 4, p.pop),
    panel(4, 4, 30, 32, 2, p.trim) + line("M9 25V15M14 29V11M19 23V17M24 31V9M29 26V14", p.dark, 2), "");
  const meter = x => panel(x, 5, 12, 8, 1, p.pop) + line(`M${x + 6} 12l-2 -4`, p.ink, 1.3);
  return amp + at(0, -41, enclosure(36, 38, 24, 4, [p.paper, p.side, p.shell],
    meter(4) + meter(20) + dot(8, 18, 2.7, p.accent) + ports(14, 17, p) + dot(29, 18, 2.7, p.trim),
    line("M7 7H31M7 12H31M7 17H31", p.dark, 2.1),
    panel(6, 6, 24, 26, 2, p.side) + repeat(5, i => line(`M10 ${11 + i * 4}H26`, p.dark, 1.8))));
}

function rally(p) {
  const stripes = path("M5 0H13V70H5ZM16 0H19V70H16Z", p.trim, "none");
  return enclosure(31, 40, 70, 3, [p.shell, p.side, p.shell],
    stripes + panel(4, 5, 23, 10, 2, p.dark) + dot(9, 10, 3, p.accent) + ports(15, 9, p) +
    path("M6 22H26V47L18 59H6Z", p.dark) +
    line("M11 30H21M11 36H21M11 42H21M11 48H17", p.pop, 2.3),
    path("M4 43L27 6H36L14 43ZM9 65L36 22V36L18 65Z", p.shell, "none") +
    dot(20, 33, 13, p.paper) + line("M12 53H29M12 58H29", p.trim, 1.8) +
    `<g stroke-width="2.6">${dot(20, 29.1, 3.5, "none")}${dot(20, 37, 4.2, "none")}</g>`,
    path("M5 0H13V40H5ZM16 0H19V40H16Z", p.trim, "none") +
    line("M24 8V29", p.dark, 3));
}

function candy(p) {
  const flower = repeat(5, i => group(`rotate(${i * 72})`, dot(0, -7.5, 5.4, p.paper)));
  return foot(10, 5, p) + foot(35, 18, p) + foot(64, 3, p) +
    at(0, -3, enclosure(37, 38, 54, 10, [p.shell, p.side, p.paper],
      panel(7, 9, 23, 36, 11, p.paper) + dot(18.5, 21, 8, p.trim) +
      path("M18.5 26C5 17 17 15 18.5 19C20 15 32 17 18.5 26Z", p.accent) +
      ports(13, 35, p),
      panel(6, 8, 26, 38, 11, p.trim) + at(19, 27, flower + dot(0, 0, 5.4, p.pop)) +
      line("M15 42H23", p.dark, 1.6),
      panel(7, 7, 23, 24, 9, p.shell) + line("M13 14H24M13 19H24M13 24H24", p.accent, 2.5)));
}

function noir(p) {
  return enclosure(30, 40, 72, 2, [p.side, p.dark, p.shell],
    panel(4, 5, 22, 61, 1.5, p.dark) + dot(10, 12, 3.7, p.trim) + ports(15, 11, p) +
    line("M9 21V60", p.trim, 2) +
    line(repeat(7, i => `M15 ${n(25 + i * 5.7)}l7 -4`), p.shell, 2.7),
    panel(4, 6, 32, 59, 2, p.ink) + fan(20, 22, 12, p.shell, p.trim, p) +
    fan(20, 48, 12, p.shell, p.trim, p) +
    line("M7 9v.1M33 9v.1M7 62v.1M33 62v.1", p.trim, 2),
    panel(4, 6, 22, 27, 2, p.dark) + line("M9 10V29M15 10V29M21 10V29", p.shell, 2.7));
}

const towers = [studio, arcade, matcha, jelly, lunar, sunset, hiFi, rally, candy, noir];

export function tower(p) {
  return towers[p.id - 1](p);
}
