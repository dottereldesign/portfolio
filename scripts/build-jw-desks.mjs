// Build the JW workstation with node scripts/build-jw-desks.mjs.
// The two plates and the entire W are reused verbatim from the isometric mark.
import { mkdir, readFile, writeFile } from "node:fs/promises";
const assets = new URL("../assets/", import.meta.url);
const source = await readFile(new URL("jw-isometric.svg", assets), "utf8");
const out = new URL("jw-desks/", assets);
await mkdir(out, { recursive: true });
const roof = '  <use href="#plate"/>';
if (!source.includes(roof)) throw new Error("Upper JW plate missing");

const k = 1 / Math.sqrt(3);
// Use the JW extremes with neutral steps for the small illustrated surfaces.
const paper = "#fffef9",
  pearl = "#f0f0f0",
  silver = "#d2d2d2",
  shade = "#b2b2b2",
  metal = "#8a8a8a",
  steel = "#636363",
  dark = "#303030",
  ink = "#191a17";
const n = (x) => +x.toFixed(2);
const xy = (x, y) => n(x) + "," + n(y);
let art = "";
const draw = (str) => {
  art += str + "\n";
};
// Separate motion layers leave the standalone illustration unchanged at rest.
function part(name, paint) {
  draw(`<g data-part="${name}">`);
  paint();
  draw("</g>");
}
function group(transform, paint, attrs = "") {
  draw(`<g transform="${transform}" ${attrs}>`);
  paint();
  draw("</g>");
}
const at = (x, y, paint, s = 1) => group(`translate(${xy(x, y)}) scale(${s})`, paint);
// In the J's own plane, u goes away from the chair and v goes to its right.
// Keep furniture aligned with the same 30° diagonals as the two JW plates.
const floor = Number(source.match(/<use href="#plate" y="([^"]+)"/)[1]);
const project = (u, v, z = 0) => [u + v, floor + (v - u) * k - z];
const desktop = (u, v, z, paint) =>
  group(`matrix(1 0.57735 -1 0.57735 ${xy(...project(u, v, z))})`, paint);
const face = (x, y, paint, sign = -1) => group(`matrix(1 ${sign * 0.57735} 0 1 ${xy(x, y)})`, paint);
const path = (d, fill = "none", stroke = ink, sw = 1.3) =>
  draw(`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`);
const rect = (x, y, w, h, r, fill, stroke = ink, sw = 1.3) =>
  draw(
    `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
  );
const oval = (x, y, rx, ry, fill, stroke = ink, sw = 1.3) =>
  draw(
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
  );
const dot = (x, y, r, fill, stroke) => oval(x, y, r, r, fill, stroke);
function rod(d, colour, thickness) {
  path(d, "none", ink, thickness + 2.4);
  path(d, "none", colour, thickness);
}
function block(x, y, l, r, h, left = silver, right = shade, top = paper) {
  const a = xy(x - l, y - l * k - h),
    b = xy(x, y - h),
    c = xy(x + r, y - r * k - h);
  path(`M${a}L${b}v${h}L${xy(x - l, y - l * k)}Z`, left);
  path(`M${b}L${c}v${h}L${xy(x, y)}Z`, right);
  path(`M${a}L${xy(x - l + r, y - (l + r) * k - h)} ${c} ${b}Z`, top);
}

// A shallow extrusion of the J. Only the two edges facing the viewer have
// a visible lip. Keep the inner corner open all the way to the lower plate.
function tabletop() {
  // Pairs are endpoints. Four numbers give a quadratic control and endpoint.
  const left = [
    [8, 8], [6, 10, 6, 14], [6, 62], [6, 70, 14, 70], [61, 70],
    [70, 70, 70, 79], [70, 162], [70, 166, 67, 169],
  ];
  const notch = [[51, 185], [48, 188, 44, 188], [14, 188], [10, 188, 8, 190]];
  const right = [
    [8, 190], [6, 192, 6, 196], [6, 247], [6, 255, 14, 255], [84, 255], [87, 255, 89, 253],
  ];
  const back = [
    [157, 185], [159, 183, 159, 180], [159, 14], [159, 6, 151, 6], [14, 6], [10, 6, 8, 8],
  ];
  const point = (p, z) => xy(...project(p.at(-2), p.at(-1), z));
  const trace = points => "M" + point(points[0]) + points.slice(1).map(p =>
    p.length === 4 ? "Q" + point(p.slice(0, 2)) + " " + point(p) : "L" + point(p)
  ).join("");

  // Match the light and dark sides of the extruded logo around each bend.
  draw(`<linearGradient id="left-lip">
  <stop offset="25%" stop-color="${silver}"/><stop offset="30%" stop-color="${shade}"/>
  <stop offset="51%" stop-color="${shade}"/><stop offset="58%" stop-color="${silver}"/>
</linearGradient>
<linearGradient id="right-lip">
  <stop offset="40%" stop-color="${silver}"/><stop offset="48%" stop-color="${shade}"/>
</linearGradient>`);
  for (const [edge, id] of [[left, "left-lip"], [right, "right-lip"]]) {
    let lip = trace(edge) + "v8";
    for (let i = edge.length - 1; i > 0; i--) {
      const p = edge[i];
      lip += p.length === 4 ? "Q" + point(p.slice(0, 2), -8) + " " : "L";
      lip += point(edge[i - 1], -8);
    }
    path(lip + "Z", `url(#${id})`);
  }
  path(trace([...left, ...notch, ...right.slice(1), ...back]) + "Z", pearl);
}

function post(h) {
  // Square telescopic column with a low foot.
  block(12, 22 * k, 34, 10, 6, steel, dark, silver);
  block(0, 10 * k - 6, 10, 10, 27, metal, steel, pearl);
  block(0, 8 * k - 33, 8, 8, h - 35, paper, silver);
}

function desk(h) {
  // Both pairs of feet stay under the returns, clear of the chair.
  for (const [u, v] of [[98, 47], [25, 38], [91, 223], [26, 222]]) {
    part("leg", () => at(...project(u, v), () => post(h)));
  }
  part("top", () => at(0, -h, tabletop));
}

function wallpaper() {
  rect(0, 0, 100, 60, 0, "#22386c", "none");
  // Wrap the stepped landscape around the same parabola as the panel.
  const pixel = (x, y) => xy(x, y + 10 * ((x - 50) / 50) ** 2);
  function ridge(steps, colour) {
    let d = "M" + pixel(0, steps[0]);
    for (let i = 1; i <= steps.length; i++) {
      const x = (100 * i) / steps.length;
      d += "L" + pixel(x, steps[i - 1]);
      if (i < steps.length) d += "L" + pixel(x, steps[i]);
    }
    path(d + "V60H0Z", colour, "none");
  }
  ridge([37, 37, 33, 29, 25, 28, 32, 35, 39, 39, 36, 33, 29, 24, 28, 32, 35, 35], "#47d1c2");
  ridge([43, 43, 39, 36, 40, 44, 46, 46, 42, 39, 36, 41, 43], "#148582");
  path("M45 14H55V18H58V30H55V34H45V30H42V18H45Z", "#ffbd45", "none");
  path("M9 17l5 -1.5m8 5l6 -1.2M68 19l5 1m10 -2l5 1.5", "none", paper, 2.7);
}

const centre = 113;

function monitor() {
  // A low graphite base and a single upright behind the curve.
  block(...project(110, centre + 17), 34, 24, 2, dark, ink, steel);
  block(...project(117, centre + 5, 2), 10, 8, 21, steel, dark, metal);
  block(...project(109, centre + 5, 16), 10, 9, 5, dark, ink, silver);
  face(...project(101, centre - 60, 65), () => {
    path("M0 0l3 -3.46Q63 -23.46 123 -3.46L120 0Q60 -20 0 0Z", metal);
    path("M120 0l3 -3.46v54L120 54Z", steel);
    path("M0 0Q60 -20 120 0V54Q60 34 0 54Z", ink);

    // The 3440:1440 panel spans 100 × 50 units plus 10 of bow. Clip the
    // wallpaper and the assembly's 100 × 60 power-on effect together.
    draw('<clipPath id="jw-ultrawide"><path d="M0 10Q50 -10 100 10V60Q50 40 0 60Z"/></clipPath>');
    group("translate(2 -8.2) scale(1.16 .9712)", () => part("screen", wallpaper),
      'clip-path="url(#jw-ultrawide)"');
    path("M57 42h6", "none", metal, 0.9);
    dot(116, 50.7, 0.7, pearl, "none");
  }, 1);
}

function keyboard() {
  // Compact six-row layout with the Mini's short function row and arrow cluster.
  const rows = [
    Array(14).fill(1),
    [...Array(12).fill(1), 2],
    [1.5, ...Array(11).fill(1), 1.5],
    [1.75, ...Array(10).fill(1), 2.25],
    [2.25, ...Array(9).fill(1), 2.75],
    [1, 1, 1, 1.25, 4.5, 1.25, 1, 1, 1, 1],
  ];
  rect(0, 0, 52, 22, 2, dark, ink, 1);
  at(-1.4, -1.4, () => {
    rect(0, 0, 52, 22, 2, silver, ink, 0.9);
    rows.forEach((row, i) => {
      let x = 1.7;
      const y = i === 0 ? 1.3 : 4.1 + (i - 1) * 3.45;
      row.forEach((units, j) => {
        const w = units * 3.5 - 0.45;
        const paired = i === 0 && j >= 1 && j <= 3;
        rect(x, y, w, i === 0 ? 2.1 : 2.95, 0.7, paired ? pearl : steel, ink, 0.45);
        if (i === 5 && j === 8) path(`M${xy(x, y + 1.45)}h3`, "none", metal, 0.55);
        else if (i && units === 1) dot(n(x + w / 2), n(y + 1.45), 1, "#505050", "none");
        x += units * 3.5;
      });
    });
  });
}

function mouse() {
  rect(0, 0, 23, 24, 3, shade, steel, 0.9);
  // Sculpted right-handed shell, flared thumb rest and metal scroll wheel.
  at(13, 13, () => {
    path("M-6 -8Q4 -12 6 -6C8 1 7 10 0 10Q-5 10 -10 5Q-11 3 -8 1L-7 -1Z", dark, ink, 1);
    path("M-10 4L-5 0L-3 6L0 9Q-7 8 -10 4Z", steel, ink, 0.6);
    path("M-6 -10L2 -12L6 -6Q8 6 2 9L-3 6Z", steel, ink, 0.8);
    path("M5 -6L2 -1L5 3M2 -1L0 5L5 3", "none", dark, 0.5);
    at(-3, -3, () => {
      path("M-5 -7Q0 -10 5 -9C7 -3 7 7 2 9Q-4 10 -6 4Z", dark, ink, 0.9);
      path("M-5 -7Q-1 -11 5 -9L5 -2L0 -1L-6 3Z", steel, ink, 0.8);
      path("M0 -10V-1", "none", ink, 0.9);
      rect(-1.3, -8.7, 2.6, 4.5, 1, silver, ink, 0.7);
      path("M-0.7 -6.5h1.4M-0.7 -2.6h1.4", "none", metal, 0.6);
      path("M-5.6 -3v2.2M-1 5h2", "none", silver, 0.9);
    });
  });
}

function peripherals() {
  desktop(104, centre - 36, 0, keyboard);
  desktop(105, centre + 21, 0, mouse);
}

function tower() {
  // Turn the chassis a quarter turn so its narrow face looks into the same
  // opening as the display and its depth follows the right-hand return.
  const u = 48, v = 220, width = 30, depth = 38, height = 62;
  block(...project(u, v + width), width, depth, height, pearl, shade, pearl);
  face(...project(u, v, height), () => {
    rect(3, 5, 24, 13, 2, silver);
    dot(9, 11.5, 3.1, steel);
    path("M17 12h2m3 0h2", "none", ink, 1.6);
    rect(4, 23, 22, 34, 2, dark);
    for (let y = 27; y <= 54; y += 4) path("M8 " + y + "h14", "none", metal, 1.55);
  }, 1);
  face(...project(u, v + width, height), () => {
    rect(4, 5, depth - 8, height - 10, 2, silver, steel, 1);
    for (let j = 0; j < 6; j++) path("M" + (9 + 3.6 * j) + " 39v12", "none", steel, 1.5);
    dot(31, 10, 1.2, steel, "none");
    dot(31, height - 10, 1.2, steel, "none");
  });
}

// The embedded image follows the page's color-scheme, even on a saved dark theme.
function lamp() {
  at(...project(53, 35), () => {
    draw(`<style>.lit { display: none } @media (prefers-color-scheme: dark) { .lit { display: inline } }</style>
<defs>
  <linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="12" y1="-67" x2="120" y2="32">
    <stop stop-color="${paper}" stop-opacity=".8"/>
    <stop offset=".25" stop-color="${paper}" stop-opacity=".33"/>
    <stop offset=".48" stop-color="${paper}" stop-opacity=".08"/>
    <stop offset=".62" stop-color="${paper}" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="glow">
    <stop stop-color="${paper}"/>
    <stop offset=".3" stop-color="${paper}" stop-opacity=".72"/>
    <stop offset="1" stop-color="${silver}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="pool">
    <stop stop-color="${paper}" stop-opacity=".34"/>
    <stop offset=".72" stop-color="${paper}" stop-opacity=".19"/>
    <stop offset="1" stop-color="${paper}" stop-opacity="0"/>
  </radialGradient>
</defs>
<g class="lit" stroke="none">
  <path d="M-0.2 -53.7L24.2 -80.3L145 23Q135 50 76 23Z" fill="url(#beam)"/>
  <ellipse transform="translate(120 32) rotate(30)" rx="55" ry="19" fill="url(#pool)"/>
</g>`);

    oval(0, 0, 15, 8, shade);
    oval(0, -3, 15, 8, pearl);
    rod("M0 -5C-1 -28 -37 -69 -7.9 -85.2", steel, 5);

    // Aim the shade and its bulb along the beam towards the shared work surface.
    group("translate(12,-67) rotate(-47.5)", () => {
      rect(-5, -30, 10, 14, 3, steel);
      dot(0, -27, 4, shade);
      dot(0, -27, 1.5, ink, "none");
      path("M-18 0Q-15 -22 -5 -22H5Q15 -22 18 0Z", silver);
      path("M-12 -6Q-10 -16 -6 -17", "none", paper, 2);
      oval(0, 0, 18, 6.5, pearl);
      oval(0, 0, 8, 4, silver);
      draw('<g class="lit">');
      oval(0, 9, 34, 34, "url(#glow)", "none");
      oval(0, 1, 12, 4, paper, "none");
      draw("</g>");
    });
  });
}

const height = 66;
part("studio", () => {
  desk(height);
  at(0, -height, () => {
    part("monitor", monitor);
    part("keys", peripherals);
    part("lamp", lamp);
    part("tower", tower);
  });
});

const illustration = source
  .replace(/<use href="#plate" y="[^"]+"\/>/, '<g data-part="lower">$&</g>')
  .replace(
    roof,
    `<g stroke-linejoin="round" stroke-linecap="round" stroke-width="1.3">\n${art}</g>\n<g data-part="upper">${roof}</g>`,
  );
await writeFile(new URL("03-pc.svg", out), illustration);
