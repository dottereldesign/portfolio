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
  rect(0, 0, 100, 60, 1, "#22386c", "none");
  path(
    "M0 46H14V41H20V36H25V31H31V37H39V42H49V47H60V42H70V34H76V29H82V35H88V42H100V60H0Z",
    "#47d1c2",
    "none",
  );
  path("M0 53H26V48H34V43H43V49H65V55H83V46H100V60H0Z", "#148582", "none");
  path("M44 12H57V16H61V27H57V31H44V27H40V16H44Z", "#ffbd45", "none");
  path("M9 12h5m57 5h6m9-8h5m-70 15h6", "none", paper, 3);
}

const centre = 121;

function monitor() {
  const width = 90;
  const left = centre - width / 2;
  // Brushed base, neck and slim widescreen, facing into the chair opening.
  block(...project(97, centre + 16), 32, 18, 2.4, metal, steel, silver);
  block(...project(98, centre + 5, 2.4), 10, 5, 15, silver, metal, pearl);
  block(...project(94, centre + 5, 14), 10, 9, 4, metal, steel, silver);
  block(...project(91, left + width, 10), width, 3, 53, ink, metal, silver);
  face(...project(91, left, 63), () => {
    rect(0, 0, width, 53, 1.5, ink);
    group("translate(2.5 2.5) scale(.85 .78)", () => part("screen", wallpaper));
    rect(2.5, 2.5, 85, 46.8, 1, "none", dark, 0.65);
    path("M1 51.4H89", "none", silver, 1.8);
    dot(85, 51.4, 0.68, ink, "none");
  }, 1);
}

function peripherals() {
  // Leave room for the mouse under the right side of the display.
  const left = centre - 38;
  block(...project(74, left + 60), 60, 16, 2.5, shade, steel, pearl);
  desktop(90, left, 2.5, () => {
    for (let row = 0; row < 4; row++) {
      for (let j = 0; j < 12; j++) {
        if (row === 3 && j > 2 && j < 9) continue;
        const paint = (row === 0 && j === 0) || (row === 2 && j === 11) ? steel : paper;
        rect(1.8 + j * 4.8, 1.45 + row * 3.5, row === 3 && j === 2 ? 32.5 : 3.7, 2.65, 0.4, paint, ink, 0.5);
      }
    }
  });

  // The mouse sits on its own pad to the right, with the wheel towards the screen.
  desktop(94, left + 65, 0, () => {
    rect(0, 0, 22, 22, 3, steel);
    at(11, 11, () => {
      const shell = "M-5.6 -4Q-5.6 -8.5 0 -8.5T5.6 -4V3Q5.6 9 0 9T-5.6 3Z";
      path(shell, shade, ink, 1);
      at(-2.4, -2.4, () => {
        path(shell, paper, ink, 1);
        path("M0 -8.5V-1M-5.6 -1H5.6", "none", ink, 1);
        rect(-1.1, -6, 2.2, 3.7, 1, steel, ink, 0.8);
      });
    });
  });
}

function tower() {
  // Turn the chassis a quarter turn so its narrow face looks into the same
  // opening as the display and its depth follows the right-hand return.
  const u = 58, v = 211, width = 30, depth = 40, height = 65;
  block(...project(u, v + width), width, depth, height, pearl, shade, pearl);
  face(...project(u, v, height), () => {
    rect(3, 5, 24, 13, 2, silver);
    dot(9, 11.5, 3.1, steel);
    path("M17 12h2m3 0h2", "none", ink, 1.6);
    rect(4, 23, 22, 37, 2, dark);
    for (let y = 27; y <= 56; y += 4) path("M8 " + y + "h14", "none", metal, 1.55);
  }, 1);
  face(...project(u, v + width, height), () => {
    rect(4, 5, depth - 8, height - 10, 2, silver, steel, 1);
    for (let j = 0; j < 6; j++) path("M" + (9 + 3.6 * j) + " 41v12", "none", steel, 1.5);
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
