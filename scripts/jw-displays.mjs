// All ten displays share the sign-in artwork. Their frames, mounts and
// footprints are drawn independently in the workstation's projected plane.
import { monitorScreen } from "./jw-monitor.mjs";

const path = (d, fill, stroke = "inherit", weight = .9) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`;
const line = (d, colour, weight) => path(d, "none", colour, weight);
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none"/>`;
const group = (transform, body) => `<g transform="${transform}">${body}</g>`;

// Bezel width, chin, radius, depth, horizontal scale, and the stand's
// horizontal footprint. Leave clearance for the keyboard in front.
const designs = [
  [2.0, 3.3, 3.2, 3.2, 1,    "M-19 0a19 9 0 1 0 38 0a19 9 0 1 0 -38 0Z"],
  [2.6, 3.9, 2,   4.5, 1.04, "M-25 -5L-7 -7L4 -3L23 10L18 11L-3 1L-24 -2Z"],
  [3.2, 6,   6,   5,   .94,  "M-21 -5Q-22 -11 -11 -11Q-5 -11 15 -3C29 3 19 13 9 10L-14 2Q-21 0 -21 -5Z"],
  [1.6, 8,   2.5, 2,   .98,  "M-21 -3L-9 -10L22 6L10 13Z"],
  [2.3, 4.5, 5.2, 4,   1,    "M-23 -3Q-10 -16 15 -6L22 3Q10 12 -11 6Z"],
  [1.8, 2.4, 1.8, 3,   1.07, "M-25 -6L-12 -9L4 -5L25 9L19 10L0 2L-21 -2Z"],
  [2.5, 6.7, 3.6, 4,   .98,  "M-21 -4L-11 -10Q-9 -11 -7 -10L20 4Q23 6 20 7L11 12Z"],
  [2.2, 4.3, 4.2, 3,   1.02, "M-18 0a18 8 0 1 0 36 0a18 8 0 1 0 -36 0Z"],
  [3,   5.2, 7,   4.9, .92,  "M-20 0a20 10 0 1 0 40 0a20 10 0 1 0 -40 0Z"],
  [1.3, 2,   1.5, 2.4, 1.05, "M-18 -4L-10 -9L18 5L10 10Z"],
];

function stand(p, footprint) {
  const { shell, dark, paper, trim, side, ink } = p;
  const base = [shell, dark, side, shell, trim, dark, shell, shell, side, ink][p.id - 1];
  const upright = [
    path("M-6 -26H5V-1L0 2L-6 -1Z", side) + path("M-6 -24H0V2L-6 -1Z", shell),
    path("M-7 -28H6V0L0 3L-7 -1Z", dark) + line("M-3 -20V0", side, 2),
    path("M-7 -26H8L10 -2Q2 5 -12 -1Z", shell) + path("M4 -22H8L10 -2L4 1Z", side),
    path("M-7 -25H7V-8Q7 -5 14 0L5 5L-8 -2Z", shell) + line("M-6 -15V-3L4 2", paper, 1.4),
    path("M-9 -28H9V0L5 2V-16H-5V2L-9 0Z", side) + line("M-8 -16V-2", shell, 1.6),
    path("M-5 -27H5V0H-5Z", dark) + line("M2 -25V-1", side, 2),
    path("M-6 -26H6L8 -1L2 2L-8 -2Z", dark) + line("M1 -21V0", ink, 1.2),
    path("M-9 -26H7L10 0Q0 4 -10 0Z", shell) + line("M-7 -18L-8 -2L0 0", paper, 1.6),
    path("M-5 -27H5C5 -12 4 -8 11 -2Q4 5 -11 -1Q-4 -8 -5 -27Z", shell),
    path("M-3 -26H3V0L0 2L-3 0Z", ink),
  ];
  const edge = p.id === 8 ? p.trim : p.side;
  return group("translate(231 303)", path(footprint, edge)
    + group("translate(0 -1)", path(footprint, edge, edge, 1.5))
    + group("translate(0 -2)", path(footprint, base) + upright[p.id - 1]));
}

// A continuous curve around the glass, swept back to form the metal rim.
function panel(p, bezel, chin, r, depth) {
  const { ink, dark, shell, paper, side, trim } = p;
  const x = 118 + bezel, y = 52 + chin, t = 2 - bezel, l = 2 - bezel;
  const dy = +(depth * 1.1547).toFixed(2);
  const top = `M${l} ${t+r}q0 -${r} ${r} -${r}Q60 ${t-20} ${x-r} ${t}q${r} 0 ${r} ${r}`;
  const edge = `V${y-r}q0 ${r} -${r} ${r}`;
  const front = top + edge + `Q60 ${y-20} ${l+r} ${y}q-${r} 0 -${r} -${r}Z`;
  const cap = top + `l${depth} -${dy}q0 -${r} -${r} -${r}Q${60+depth} ${t-20-dy} ${l+r+depth} ${t-dy}q-${r} 0 -${r} ${r}Z`;
  const wall = `M${x} ${t+r}` + edge + `l${depth} -${dy}q${r} 0 ${r} -${r}V${t+r-dy}Z`;
  const bezelColour = [ink, ink, dark, ink, dark, ink, ink, side, dark, ink][p.id - 1];
  // The lower rail is intentionally plain. Only a discreet status light
  // or a single material seam breaks the silhouette.
  const lower = [shell, dark, shell, shell, shell, ink, shell, paper, shell, ink][p.id - 1];
  const rail = `M2 51.5Q60 32 118 51.5V${y-r}q0 ${r} -${r} ${r}Q60 ${y-20} ${2+r} ${y}q-${r} 0 -${r} -${r}Z`;
  const finish = [
    dot(60, 44, .7, trim),
    line("M103 49l6 1.5", trim, .85),
    line("M8 54Q60 38 112 54", side, .9),
    dot(60, 46.5, 1.1, side),
    line("M54 44.5H66", side, 1.15),
    dot(113, 52, .6, p.pop),
    line("M12 54Q59 40 106 53", side, .75),
    line("M11 51Q60 36 109 51", shell, .9),
    dot(110, 52, .8, p.accent),
    line("M55 43.4H65", trim, .7),
  ];
  return path(cap, p.id === 10 ? ink : shell) + path(wall, side)
    + path(front, bezelColour, "none")
    + path(rail, lower, "none")
    + path(front, "none", ink)
    + finish[p.id - 1];
}

export function display(p) {
  const [bezel, chin, corner, depth, width, footprint] = designs[p.id - 1];
  const left = 60 * (1 - width);
  const radius = Math.min(corner - .6, 3);
  const aperture = `M0 ${10+radius}Q0 10 ${radius} 9.5Q50 -9.5 ${100-radius} 9.5Q100 10 100 ${10+radius}V${60-radius}Q100 60 ${100-radius} 59.5Q50 40.5 ${radius} 59.5Q0 60 0 ${60-radius}Z`;
  return `${stand(p, footprint)}
    <g transform="matrix(1 .57735 0 1 154 199.55) translate(${left} 0) scale(${width} 1)">
      ${panel(p, bezel, chin, corner, depth)}
      <clipPath id="jw-ultrawide"><path d="${aperture}"/></clipPath>
      <g transform="translate(2 -8.2) scale(1.16 .9712)" clip-path="url(#jw-ultrawide)">
        <g data-part="screen">${monitorScreen}</g>
      </g>
    </g>`;
}
