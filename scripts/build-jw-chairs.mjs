// Run with node scripts/build-jw-chairs.mjs. All chairs share the JW viewBox,
// so the picker only has to switch one SVG reference to change the furniture.
import { readFile, writeFile } from "node:fs/promises";

const assets = new URL("../assets/", import.meta.url);
const logo = await readFile(new URL("jw-isometric.svg", assets), "utf8");
const viewBox = logo.match(/viewBox="([^"]+)"/)[1];
const floor = Number(logo.match(/<use href="#plate" y="([^"]+)"/)[1]);
const k = 1 / Math.sqrt(3);
const ink = "#191a17", dark = "#303030", steel = "#636363", metal = "#8a8a8a";
const shade = "#b2b2b2", silver = "#d2d2d2", pearl = "#f0f0f0", paper = "#fffef9";
const n = x => +x.toFixed(2);
// Local origin is the swivel. Positive u points at the monitor, v at the tower.
const pt = (u, v, z) => `${n(u + v)},${n((v - u) * k - z)}`;
const swivel = pt(33, 113, -floor);
// The desk legs stand on the lower logo. The chair sits in its cutout,
// one full plate thickness farther down, on the same baseline as the logo.
const ground = 62.05;
const svg = [];
const draw = s => svg.push(s);
function group(attrs, paint) {
  draw(`<g ${attrs}>`);
  paint();
  draw("</g>");
}
const at = (x, y, paint) => group(`transform="translate(${n(x)} ${n(y)})"`, paint);
const path = (d, fill = "none", width = 1.3, stroke = ink) =>
  draw(`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`);
const line = (d, colour, width = 1) => path(d, "none", width, colour);
const oval = (x, y, rx, ry, fill, sw = 1) =>
  draw(`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke-width="${sw}"/>`);
function tube(d, colour, width) {
  line(d, ink, width + 2);
  line(d, colour, width);
}
function use(id) {
  draw(`<use href="#${id}"/>`);
}

// The rear face leans away from the screen while the seat stays horizontal.
function back(height, lean, paint) {
  const rear = -23 - lean * (height - 40);
  group(`transform="matrix(1 0.57735 ${lean} ${n(1 - k * lean)} ${pt(rear, 0, height)})"`, paint);
}

// A thin, bound mat makes the contact plane visible inside the J's opening.
function mat() {
  oval(0, ground + 1.8, 40, 40 * k, steel);
  oval(0, ground, 40, 40 * k, shade, 1.2);
  oval(0, ground, 37.5, 37.5 * k, shade, 0.5);
}

function base(spokes, colour) {
  const wheels = spokes === 5;
  const radius = wheels ? 32 : 33;
  const feet = Array.from({ length: spokes }, (_, i) => {
    const a = (i / spokes + (wheels ? -0.055 : 0.125)) * 2 * Math.PI;
    const x = radius * Math.cos(a);
    const y = ground + radius * k * Math.sin(a);
    return { x, y };
  }).sort((a, b) => a.y - b.y);
  for (const { x, y } of feet) {
    at(x, y, () => {
      if (wheels) {
        oval(1, -4.6, 4.8, 4, dark);
        oval(-1, -3.9, 3.5, 3.9, ink);
        oval(-1, -3.9, 1.65, 1.95, silver, 0.5);
      } else {
        oval(0, -2, 4.5, 2.4, dark);
      }
    });
    tube(`M0 ${ground - 14}Q${n(x * 0.85)} ${n(ground + (y - ground) * 0.7 - 13)} ${n(x)} ${n(y - (wheels ? 8 : 4))}`, colour, 4);
  }
  // Telescoping lift and a foot ring for the raised worktop.
  tube("M0 48V-32", silver, 8);
  line("M-2 16V-25", paper, 1.8);
  tube("M0 48V12", steel, 11);
  oval(0, 12, 5.5, 2.8, silver);
  tube("M0 23L-22 22M0 23L21 18", metal, 2.6);
  tube("M-5 10A23 13.28 0 1 0 5 10", colour, 3.1);
  oval(0, -24, 8, 3.5, metal);
  oval(0, -30, 14, 6, dark);
  line("M9 -31l9 8h5", ink, 2.5);
}

function seat(top, edge) {
  path("M-42 -43V-35Q-42 -32 -35 -28L-10 -14Q0 -8 11 -14L37 -29Q43 -32 43 -36V-43Z", edge);
  path("M-37 -49L-11 -64Q0 -70 12 -64L37 -50Q49 -43 38 -36L10 -20Q0 -15 -11 -20L-37 -35Q-48 -42 -37 -49Z", top);
  line("M6 -15Q10 -16 13 -18L38 -32", top, 0.9);
}

function arm(side, loop = false) {
  const p = (u, z) => pt(u, side * 26, z);
  const rail = loop
    ? `M${p(-17, 36)}L${p(-17, 54)}L${p(13, 54)}Q${p(17, 54)} ${p(17, 50)}L${p(17, 36)}L${pt(17, side * 19, 34)}`
    : `M${pt(1, side * 16, 34)}L${p(1, 35)}L${p(1, 56)}`;
  tube(rail, loop ? pearl : metal, 3.8);
  const ends = `M${p(-12, 57)}L${p(14, 57)}`;
  tube(ends, dark, 6);
  line(`M${p(-12, 59)}L${p(14, 59)}`, steel, 2);
}

function mesh() {
  use("casters");
  arm(-1);
  seat(steel, dark);
  arm(1);
  back(103, 0.12, () => {
    // A light outer rim, woven inset and forked lumbar support.
    path("M-22 6Q-21 -6 -7 -6H20Q30 -6 29 6L25 35Q24 42 17 46L-17 39Z", shade);
    path("M-23 9Q-24 0 -14 0H15Q25 0 24 10L20 37Q19 46 9 46H-9Q-19 46 -20 37Z", paper);
    path("M-19 10Q-20 4 -14 4H15Q21 4 20 11L16 36Q15 42 9 42H-9Q-15 42 -16 36Z", "url(#weave)", 1);
    path("M-19 24Q-14 23 -11 28L0 36L12 27Q15 24 19 24L17 31L5 43V53L-5 55V43L-17 31Z", silver);
    path("M-4 38Q0 35 4 38V65L0 70H-5Z", paper, 1);
    oval(0, 42, 2.6, 2.6, dark);
    line("M-7 11H7", silver, 1.5);
  });
}

function shell() {
  use("pedestal");
  seat(pearl, shade);
  path("M-38 -45L-6 -64Q1 -67 11 -62L35 -48Q43 -43 33 -38L7 -23Q-2 -19 -11 -25Z", steel);
  // A continuous moulded back curls forward into the two sides of the pan.
  back(86, 0.16, () => {
    path("M-22 7Q-17 -5 -5 -5H15Q26 -5 27 4L28 24Q29 39 37 32Q32 46 24 48L0 49Z", shade);
    path("M-24 11Q-26 0 -13 0H11Q23 0 23 11C23 29 22 42 29 44Q25 49 1 49Q-22 49 -23 32Z", paper);
    path("M-9 10Q0 8 9 10Q14 14 8 17Q0 16 -8 17Q-14 15 -9 10Z", dark, 1);
    line("M-8 15Q0 13 8 15", metal, 1.6);
    line("M-16 30Q-10 40 3 40", silver, 2);
  });
}

function executive() {
  use("casters");
  arm(-1, true);
  seat(dark, steel);
  arm(1, true);
  back(104, 0.14, () => {
    path("M-23 6L-16 -4Q-12 -8 -6 -8H22Q33 -8 33 3V49Q33 55 24 60L-15 43Z", steel);
    path("M-25 7Q-25 0 -17 0H16Q25 0 25 7V52Q25 61 17 61H-17Q-25 61 -25 52Z", dark);
    for (let y = 10; y < 56; y += 8) {
      line(`M-20 ${y}H20l7 -6`, ink, 1.5);
      line(`M-18 ${y + 1.8}H18`, steel, 0.9);
    }
    for (const x of [-23, 23]) {
      tube(`M${x} 7V55Q${x} 59 ${x * 0.75} 63`, pearl, 2.5);
    }
    tube("M-21 46H21", silver, 3.5);
  });
}

function studio() {
  // A bent tubular sled underneath a separate seat and floating backrest.
  const foot = 2 - ground;
  for (const side of [-1, 1]) {
    const p = (u, z) => pt(u, side * 17, z);
    tube(`M${p(-17, foot)}L${p(11, foot)}Q${p(19, foot)} ${p(19, foot + 8)}L${p(17, 29)}Q${p(17, 35)} ${p(11, 35)}L${p(-15, 35)}`, silver, 3.5);
  }
  tube(`M${pt(-17, -17, foot)}L${pt(-17, 17, foot)}`, silver, 3.5);
  tube(`M${pt(18, -17, -20)}L${pt(18, 17, -20)}`, dark, 3);
  seat(paper, metal);
  for (const v of [-15, 15]) {
    tube(`M${pt(-16, v, 33)}L${pt(-24, v, 35)}L${pt(-27, v, 76)}`, dark, 3.5);
  }
  back(88, 0.1, () => {
    path("M-24 10Q-23 -4 -11 -5H16Q29 -5 29 5V10Q29 19 20 23L-19 20Z", metal);
    path("M-25 11Q-25 0 -13 0H13Q25 0 25 11V15Q25 25 12 25H-12Q-25 25 -25 15Z", paper);
    for (const x of [-15, 15]) oval(x, 14, 2.1, 2.1, steel);
  });
}

function highBack() {
  use("graphite");
  arm(-1);
  seat(dark, steel);
  arm(1);
  back(120, 0.12, () => {
    path("M-14 4Q-10 -6 -4 -6H14Q23 -6 24 6L26 14L33 20Q35 23 31 30L26 42L27 56L18 66L-10 57Z", steel);
    path("M-14 6Q-13 0 -8 0H9Q15 0 16 7L18 17L27 25L20 44L22 59Q15 68 0 68Q-15 68 -22 59L-20 44L-27 25L-17 17Z", dark);
    for (const s of [-1, 1]) group(`transform="scale(${s} 1)"`, () => {
      path("M5 18L14 21L13 28L5 25Z", pearl, 1);
      path("M25 24L15 36L7 57L20 44L27 25Z", silver, 1);
      line("M13 51L17 58", metal, 1.5);
    });
    path("M-6 9L0 12L6 9L0 16Z", paper, 0);
    path("M-9 62Q0 65 9 62V79H-9Z", steel);
  });
}

draw(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">
<defs>
<pattern id="weave" width="3" height="3" patternUnits="userSpaceOnUse">
  <rect width="3" height="3" fill="${dark}"/>
  <path d="M0 0H3M0 0V3" fill="none" stroke="${metal}" stroke-width="1.3"/>
</pattern>`);
group('id="casters"', () => base(5, silver));
group('id="graphite"', () => base(5, dark));
group('id="pedestal"', () => base(4, pearl));
const placement = `transform="translate(${swivel})" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round"`;
group(`id="mat" ${placement}`, mat);
[mesh, shell, executive, studio, highBack].forEach((paint, index) => {
  group(`id="chair-${index + 1}" ${placement}`, paint);
});
draw("</defs>");
use("mat");
use("chair-1");
draw("</svg>");
await writeFile(new URL("jw-desks/chairs.svg", assets), svg.join("\n") + "\n");
