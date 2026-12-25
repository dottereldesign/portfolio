// Build the retro JW desk with node scripts/build-jw-desks.mjs.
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
// Local axes for a horizontal surface and for the two vertical faces.
const flat = (x, y, paint) => group(`matrix(1 -0.57735 1 0.57735 ${xy(x, y)})`, paint);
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

// A rounded front edge with the same contour repeated under the surface.
function top(edge, back, depth = 8, colour = paper, lip = silver) {
  // Reverse the curves on the lower edge, keeping both lips concentric.
  const segments = edge.match(/[MLQC][^MLQC]+/g).map((cmd) => cmd.slice(1).trim().split(/ +/).map(Number));
  let rim = edge + "v" + depth;
  for (let i = segments.length - 1; i > 0; i--) {
    const values = segments[i];
    const prev = segments[i - 1];
    rim += { 2: "L", 4: "Q", 6: "C" }[values.length];
    for (let j = values.length - 4; j >= 0; j -= 2) rim += xy(values[j], values[j + 1] + depth) + " ";
    rim += xy(prev.at(-2), prev.at(-1) + depth);
  }
  path(rim + "Z", lip);
  path(edge + back + "Z", colour);
}

function post(h) {
  // A square telescopic column with a wide, low foot.
  block(12, 22 * k, 34, 10, 6, steel, dark, silver);
  block(0, 10 * k - 6, 10, 10, 39, metal, steel, pearl);
  block(0, 8 * k - 45, 8, 8, h - 47, paper, silver);
}

function desk(h) {
  // Two supports under the keyboard end, two under the PC tower.
  for (const [x, y] of [
    [140, 292],
    [51, 313],
    [307, 377],
    [249, 411],
  ]) {
    part("leg", () => at(x, y, () => post(h)));
  }
  part("top", () =>
    at(0, -h, () => {
      top(
        "M10 307L66 339Q87 351 110 338C156 312 167 315 181 336L223 410Q244 447 282 425L337 393",
        "L337 355L134 238",
        12,
        pearl,
        shade,
      );
    }),
  );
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

function retro() {
  block(102, 299, 39, 61, 72, shade, silver, pearl);
  face(97, 221, () => {
    rect(0, 0, 68, 83, 7, pearl);
    rect(5, 6, 58, 52, 6, metal);
    group("translate(8 9) scale(.52 .77)", () => part("screen", wallpaper));
    rect(8, 9, 52, 46, 3, "none");
    rect(9, 66, 28, 4, 1, dark);
    rect(46, 65, 11, 7, 1, shade);
    dot(59, 76, 1.5, ink);
  });
  face(
    64,
    208,
    () => {
      for (let i = 0; i < 5; i++) path("M6 " + (i * 4 + 23) + "h15", "none", ink, 1.5);
    },
    1,
  );
}

function peripherals() {
  // The keyboard and mouse pad share the desk axes, with a six-unit gap.
  flat(86, 318, () => {
    rect(0, 3, 59, 19, 2, steel);
    rect(0, 0, 59, 19, 2, pearl);
    for (let row = 0; row < 4; row++) {
      for (let j = 0; j < 12; j++) {
        if (row === 3 && j > 2 && j < 9) continue;
        const paint = (row === 0 && j === 0) || (row === 2 && j === 11) ? steel : paper;
        rect(2 + j * 4.65, 1.9 + row * 4, row === 3 && j === 2 ? 31.4 : 3.6, 3, 0.45, paint, ink, 0.55);
      }
    }

    rect(65, 1, 22, 26, 4, steel);
    // Run the cable over the pad and behind the computer.
    path("M78.4 3.1C78 -6 92 2 91 -16", "none", ink, 1.1);
    at(76, 14, () => {
      // Lift the shell vertically in the isometric view, keeping its base on the pad.
      const shell = "M-5.6 -4Q-5.6 -8.5 0 -8.5T5.6 -4V3Q5.6 9 0 9T-5.6 3Z";
      path(shell, shade, ink, 1);
      at(2.4, -2.4, () => {
        path(shell, paper, ink, 1);
        path("M0 -8.5V-1M-5.6 -1H5.6", "none", ink, 1);
        rect(-1.1, -6, 2.2, 3.7, 1, steel, ink, 0.8);
      });
    });
  });
}

function tower() {
  const x = 262,
    y = 409,
    h = 75,
    l = 50,
    r = 38;
  block(x, y, l, r, h, silver, pearl, pearl);
  face(x, y - h, () => {
    rect(4, 7, r - 8, 13, 1, pearl);
    rect(7, 12, r - 14, 3, 0, dark);
    rect(4, 23, r - 8, 9, 1, shade);
    dot(9, 41, 3, steel);
    for (let i = 0; i < 4; i++) path("M7 " + (h - 19 + i * 4) + "h" + (r - 14));
  });
  face(
    x - l,
    y - h - l * k,
    () => {
      for (let i = 0; i < 5; i++) path("M8 " + (h - 10 - i * 4) + "h" + (l - 18), "none", steel, 1.5);
    },
    1,
  );
}

// The embedded image follows the page's color-scheme, even on a saved dark theme.
function lamp() {
  at(36, 306, () => {
    draw(`<style>.lit { display: none } @media (prefers-color-scheme: dark) { .lit { display: inline } }</style>
<defs>
  <linearGradient id="beam" gradientUnits="userSpaceOnUse" x1="12" y1="-67" x2="108" y2="-4">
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
  <path d="M2.1 -52L21.9 -82L157 -42Q187 -27 117 10Q70 35 55 25Z" fill="url(#beam)"/>
  <ellipse transform="translate(108 -4) rotate(-27)" rx="73" ry="24" fill="url(#pool)"/>
</g>`);

    oval(0, 0, 15, 8, shade);
    oval(0, -3, 15, 8, pearl);
    rod("M0 -5C-1 -28 -37 -69 -10.6 -81.8", steel, 5);

    // Aim the shade and its bulb along the beam towards the shared work surface.
    group("translate(12,-67) rotate(-56.7)", () => {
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

const height = 99;
part("studio", () => {
  desk(height);
  at(0, -height, () => {
    part("keys", peripherals);
    part("monitor", retro);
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
