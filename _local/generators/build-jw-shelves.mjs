/**
 * Render the furniture studies between the two existing JW plates.
 * Run node _local/generators/build-jw-shelves.mjs after changing a layout or the mark.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";

const assets = new URL("../../assets/", import.meta.url);
const output = new URL("jw-concepts/", assets);
await mkdir(output, { recursive: true });
const stack = await readFile(new URL("jw-isometric.svg", assets), "utf8");
const roof = '  <use href="#plate"/>';
if (!stack.includes(roof)) throw new Error("Cannot find the upper JW plate");

// Positions are measured on the projected base. Each cabinet starts at its
// nearest corner. l and r run up the two 30° axes, z rises vertically.
const slope = 1 / Math.sqrt(3);
const ceiling = 248;
const ivory = "#fffef9",
  milk = "#faf1ec",
  blush = "#ebd8d5";
const side = "#dcc3c3",
  inside = "#bea4a8",
  line = "#483538";
const n = (value) => +value.toFixed(2);
const point = (x, y) => n(x) + "," + n(y);
let art;
const add = (markup) => {
  art += markup + "\n";
};
const path = (d, fill = "none", attr = "") => add(`<path d="${d}" fill="${fill}"${attr}/>`);
const rect = (x, y, w, h, radius, fill) =>
  add(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${radius}" fill="${fill}"/>`);

function wall(x, y, sign, draw) {
  add(`<g transform="matrix(1 ${n(sign * slope * 100) / 100} 0 1 ${point(x, y)})">`);
  draw();
  add("</g>");
}

function box(x, y, l, r, z, h, front = blush, end = side, top = ivory) {
  const p = (a, b, c) => point(x - a + b, y - z - (a + b) * slope - c);
  const left = p(l, 0, h),
    near = p(0, 0, h),
    right = p(0, r, h);
  path(`M${left}L${near}v${h}L${p(l, 0, 0)}Z`, front);
  path(`M${near}L${right}v${h}L${p(0, 0, 0)}Z`, end);
  path(`M${left}L${p(l, r, h)} ${right} ${near}Z`, top);
}

// Rounded front lips along a continuous worktop, including inside corners.
function slab(corners, z, thickness = 7, radius = 8, back = []) {
  const pts = corners.map(([x, y]) => [x, y - z]);
  const towards = (a, b) => {
    const t = Math.min(0.45, radius / Math.abs(b[0] - a[0]));
    return point(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
  };
  const edge = (list) =>
    list
      .slice(1, -1)
      .map((p, i) => `L${towards(p, list[i])}Q${point(...p)} ${towards(p, list[i + 2])}`)
      .join("");
  const start = point(...pts[0]),
    end = point(...pts.at(-1));
  const reverse = pts.map(([x, y]) => [x, y + thickness]).reverse();
  path(`M${start}${edge(pts)}L${end}v${thickness}${edge(reverse)}L${point(...reverse.at(-1))}Z`, blush);
  const [x, y] = pts[0],
    [u, v] = pts.at(-1);
  const peak = (x + u + (y - v) / slope) / 2;
  const rear = back.length
    ? back.map(([x, y]) => point(x, y - z)).join(" ")
    : point(peak, y - (peak - x) * slope);
  path(`M${start}${edge(pts)}L${end} ${rear}Z`, ivory);
}

function post(x, y, h = ceiling, z = 0, w = 6) {
  rect(x - w / 2, y - z - h, w, h, w / 2, milk);
  add(`<ellipse cx="${x}" cy="${y - z}" rx="${w / 2 + 1}" ry="2" fill="${side}"/>`);
}

function pull(w, h, style) {
  if (style === "dot") {
    add(`<circle cx="${n(w / 2)}" cy="${n(h / 2)}" r="2.7" fill="${inside}"/>`);
  } else if (style === "slot") {
    rect(w / 2 - 8, 5, 16, 3, 1.5, line);
  } else {
    const length = Math.min(21, w * 0.4);
    rect((w - length) / 2, h / 2 - 2, length, 4, 2, ivory);
  }
}

// A drawer bank with continuous radiused fronts or separate inset panels.
function drawers([x, y, l, r], h, count, style = "bar", face = -1, z = 0) {
  const w = face === 1 ? l : r;
  const row = (h - 12) / count;
  box(x, y - 1, l - 2, r - 2, z, 6, side, inside);
  if (style === "curve") {
    const a = x - l,
      b = x + r,
      ay = y - l * slope,
      by = y - r * slope;
    slab(
      [
        [a, ay],
        [x, y],
        [b, by],
      ],
      z + h,
      h - 6,
      19,
    );
    for (let i = 1; i < count; i++) {
      const level = z + 6 + i * row;
      path(
        `M${point(a, ay - level)}L${point(x - 19, y - level - 19 * slope)}Q${point(x, y - level)} ${point(x + 19, y - level - 19 * slope)}L${point(b, by - level)}`,
      );
    }
    wall(x + 17, y - z - 6 - 17 * slope, -1, () => {
      for (let i = 0; i < count; i++) rect((r - 17) / 2 - 7, -(i + 0.5) * row - 2, 14, 4, 1, ivory);
    });
    slab(
      [
        [a - 1, ay],
        [x, y + 1],
        [b + 1, by],
      ],
      z + h,
      6,
      19,
    );
    return;
  }
  box(x, y, l, r, z + 6, h - 12, milk, blush);
  wall(face === 1 ? x - l : x, y - z - h + 6 - (face === 1 ? l * slope : 0), face, () => {
    for (let i = 0; i < count; i++) {
      add(`<g transform="translate(2 ${n(2 + row * i)})">`);
      rect(0, 0, w - 4, row - 3, 2, face === 1 ? ivory : milk);
      pull(w - 4, row - 3, style);
      add("</g>");
    }
  });
  box(x, y + 1, l + 1, r + 1, z + h - 6, 6);
}

// Shelving is built from actual horizontal boards, a back, and two cheeks.
// A positive facing looks left, a negative one looks right.
function shelves([x, y, l, r], height, rows, face = 1, z = 0, bays = 1, open = false) {
  const w = face === 1 ? l : r;
  const d = face === 1 ? r : l;
  function board(u, v, width, depth, base, thick) {
    box(
      x + face * (v - u),
      y - (u + v) * slope,
      face === 1 ? width : depth,
      face === 1 ? depth : width,
      z + base,
      thick,
    );
  }
  if (!open) board(0, d - 3, w, 3, 0, height);
  board(w - 4, 0, 4, d, 0, height);
  for (let i = 0; i < rows; i++) board(0, 0, w, d, (i * (height - 5)) / rows, 5);
  for (let i = bays - 1; i > 0; i--) board(((w - 4) * i) / bays, 0, 4, d, 0, height);
  board(0, 0, 4, d, 0, height);
  board(0, 0, w, d, height - 5, 5);
}

function panel(x, y, w, h, sign, kind = "plain", z = 0) {
  wall(x, y - z - h, sign, () => {
    rect(0, 0, w, h, 3, blush);
    if (kind === "pegs") {
      let holes = "";
      for (let a = 10; a < w - 5; a += 12) for (let b = 10; b < h - 5; b += 12) holes += `M${a} ${b}h.1`;
      path(holes, "none", ' stroke-width="2.5" stroke-linecap="round" stroke="#96797e"');
    } else if (kind === "fluted") {
      for (let i = 7; i < w - 3; i += 8) path(`M${i} 3V${h - 3}`, "none", ' stroke="#a4868b"');
    } else if (kind === "arch") {
      const a = (w - 12) / 2;
      path(`M6 ${h - 4}V${a + 7}a${a} ${a} 0 0 1 ${2 * a} 0V${h - 4}Z`, side);
    }
  });
}

// Common footprints follow the J's two feet and the two trailing hooks.
const left = [78, 344, 62, 64],
  foot = [262, 450, 61, 74];
const spine = [234, 346, 77, 62],
  wing = [426, 353, 54, 38],
  tip = [546, 284, 54, 38];
const desk = [
  [12, 307],
  [78, 345],
  [153, 302],
  [203, 331],
  [261, 297],
];

function workstation({ top = 94, finish = "bar", back = "plain" } = {}) {
  panel(95, 263, 156, ceiling, 1, back);
  post(235, 340);
  drawers(left, top - 7, 3, finish, 1);
  post(141, 304, top - 7);
  post(202, 326, top - 7);
  slab(desk, top);
}

// Cabinet runs in the open span between the W uprights.
const bridge = [426, 353, 49, 152];

function doors([x, y, l, r], h, face, z = 0, fluted = false) {
  box(x, y, l, r, z, h, milk, blush);
  const width = face === 1 ? l : r;
  wall(face === 1 ? x - l : x, y - z - h - (face === 1 ? l * slope : 0), face, () => {
    for (let i = 0; i < 2; i++) {
      const u = (i * width) / 2;
      rect(u + 1.5, 2, width / 2 - 3, h - 4, 2, milk);
      if (fluted) {
        for (let a = 5; a < width / 2 - 4; a += 5)
          path(`M${n(u + a)} 5v${n(h - 10)}`, "none", ' stroke="#b79b9f"');
      }
      rect(width / 2 + (i ? 4 : -8), h / 2 - 11, 4, 22, 2, ivory);
    }
  });
}

// Open tubular supports keep the background visible through the furniture.
function rack([x, y, l, r], levels, h = ceiling) {
  post(x + r - l, y - (r + l) * slope, h);
  post(x - l + 5, y - (l + 1) * slope, h);
  post(x + r - 5, y - (r + 1) * slope, h);
  for (const z of levels) {
    slab(
      [
        [x - l, y - l * slope],
        [x, y],
        [x + r, y - r * slope],
      ],
      z,
      6,
      10,
    );
  }
  post(x, y - 4, h);
}

function alcove([x, y, l, r], h, face, z = 0, levels = 2) {
  const w = face === 1 ? l : r,
    d = face === 1 ? r : l;
  const start = face === 1 ? x - l : x;
  const bottom = face === 1 ? y - l * slope : y;
  box(x, y, l, r, z, h, blush, side);
  wall(start, bottom - z - h, face, () => {
    const a = w / 2 - 5;
    path(`M5 ${h - 6}V${a + 6}a${a} ${a} 0 0 1 ${a * 2} 0V${h - 6}Z`, inside);
    const shift = face * Math.min(d / 2, w * 0.24);
    const end = face === 1 ? 5 + shift : w - 5 + shift;
    const top = a + 6 - Math.sqrt(a * a - (a - Math.abs(shift)) ** 2);
    path(`M${n(end)} ${n(top)}V${h - 6}`);
    for (let i = 0; i <= levels; i++) {
      const y = h - 6 - (i * (h - a - 12)) / (levels + 1);
      const inset = Math.min(Math.abs(shift), (y - a - 6) / (2 * slope));
      const x = face === 1 ? 5 + inset : 5;
      const right = face === 1 ? w - 5 : w - 5 - inset;
      path(
        `M5 ${n(y)}L${point(x, y - inset * 2 * slope)} ${point(right, y - inset * 2 * slope)} ${point(w - 5, y)}Z`,
        ivory,
      );
      rect(5, y, w - 10, 4, 0, blush);
    }
  });
}

function bench(h = 95) {
  post(27, 303, h - 6);
  post(133, 302, h - 6);
  post(86, 266, ceiling);
  post(78, 336, h - 6);
  post(231, 334, ceiling);
  slab(desk, h, 7, 14);
}

function returnDesk(h, style) {
  // A continuous S-shaped surface around the notch in the J.
  drawers(left, h - 7, 3, style, 1);
  post(145, 301, h - 7);
  box(246, 347, 8, 30, 0, h - 7);
  drawers(foot, h - 7, 3, style);
  slab(
    [
      [12, 307],
      [78, 345],
      [152, 302],
      [268, 373],
      [197, 414],
      [262, 452],
      [340, 407],
    ],
    h,
    7,
    11,
    [
      [357, 397],
      [329, 381],
      [354, 366],
      [148, 247],
      [128, 258],
      [112, 249],
    ],
  );
}

function cubbyWall() {
  shelves([239, 344, 142, 42], ceiling, 3, 1, 0, 2);
}

function counter(h) {
  drawers(tip, h - 6, 3, "slot", 1);
  shelves(wing, h - 6, 2);
  slab(
    [
      [369, 322],
      [426, 355],
      [586, 263],
    ],
    h,
    7,
    12,
  );
}

function render(id) {
  art = "";
  switch (id) {
    case 1: // Studio
      drawers(tip, 89, 3, "bar", 1);
      shelves(tip, 159, 2, 1, 89);
      shelves(wing, ceiling, 3, 1, 0, 1, true);
      shelves([309, 279, 75, 75], ceiling, 2, -1, 0, 1, true);
      workstation({ back: "pegs" });
      drawers(foot, 100, 3, "curve");
      break;
    case 2: // Wall of cubbies
      shelves(bridge, ceiling, 4, -1, 0, 3);
      cubbyWall();
      drawers(left, 79, 2, "dot", -1);
      drawers(foot, 79, 2, "dot", 1);
      break;
    case 3: // Bent counter
      panel(385, 316, 146, ceiling, -1, "fluted");
      post(221, 296);
      post(141, 257);
      counter(102);
      returnDesk(106, "curve");
      break;
    case 4: // Suspended shelves
      rack(bridge, [46, 128, 210]);
      rack(spine, [76, 154, 224]);
      rack(left, [80, 185]);
      drawers(foot, 76, 2, "slot");
      break;
    case 5: // Arched niches
      alcove([496, 313, 45, 84], ceiling, -1);
      alcove([426, 353, 51, 70], ceiling, -1);
      panel(147, 289, 101, ceiling, 1, "arch");
      alcove(left, ceiling, 1);
      drawers(foot, 120, 4, "curve");
      break;
    case 6: // Print archive
      drawers(bridge, 139, 6, "slot");
      shelves(bridge, 109, 1, -1, 139, 2);
      shelves(spine, ceiling, 3, 1);
      drawers(left, 123, 5, "slot", 1);
      drawers(foot, 123, 5, "slot");
      break;
    case 7: // Open workbench
      rack(tip, [86, 174]);
      drawers(wing, 83, 2, "curve");
      bench();
      box(217, 407, 8, 48, 0, 89);
      box(267, 434, 8, 55, 0, 89);
      slab(
        [
          [196, 408],
          [261, 446],
          [337, 402],
        ],
        95,
        6,
        12,
      );
      break;
    case 8: // Tambour cabinets
      doors(bridge, 118, -1, 0, true);
      shelves(bridge, 130, 2, -1, 118, 1, true);
      doors(spine, ceiling, 1, 0, true);
      shelves(left, 115, 2, -1);
      doors(foot, 114, -1, 0, true);
      break;
    case 9: // Stepped shelves
      shelves(tip, ceiling, 4, 1, 0, 1, true);
      shelves(wing, 172, 3, 1, 0, 1, true);
      shelves(spine, 121, 2, 1, 0, 1, true);
      drawers(left, 65, 2, "curve");
      shelves(foot, 68, 1, -1);
      break;
    case 10: // Floating overhead lockers
      panel(383, 303, 155, ceiling, -1, "plain");
      doors(bridge, 90, -1, 158);
      panel(94, 270, 135, ceiling, 1, "pegs");
      doors([227, 322, 136, 42], 74, 1, 174);
      doors(left, 75, -1, 173);
      counter(79);
      returnDesk(81, "bar");
      break;
    case 11: // Twin rounded pedestals
      shelves(bridge, ceiling, 2, -1, 0, 2);
      shelves([222, 320, 81, 36], ceiling, 2);
      drawers(left, 106, 3, "curve");
      drawers(foot, 106, 3, "curve");
      break;
    case 12: // Corner library
      rack(bridge, [36, 112, 184]);
      shelves([241, 341, 106, 51], ceiling, 4, 1, 0, 2);
      shelves(left, ceiling, 4, -1);
      shelves(foot, ceiling, 4, 1);
      break;
    case 13: // Pegboard workshop
      panel(389, 312, 161, ceiling, -1, "pegs");
      box(409, 326, 27, 150, 145, 7);
      counter(88);
      panel(75, 264, 106, ceiling, -1, "pegs");
      workstation({ back: "pegs", finish: "slot", top: 89 });
      shelves(foot, 89, 2, -1, 0, 2);
      break;
    case 14: // Deep alcoves
      drawers(bridge, 72, 2, "bar");
      alcove(bridge, 176, -1, 72);
      shelves(spine, ceiling, 3, -1);
      drawers(left, 72, 2, "bar", 1);
      alcove(left, 176, 1, 72);
      drawers(foot, 72, 2, "bar");
      alcove(foot, 176, -1, 72);
      break;
    case 15: // Central island
      post(559, 268);
      post(397, 303);
      box(424, 349, 42, 155, 159, 7);
      drawers([420, 341, 50, 153], 83, 2, "curve");
      post(36, 309);
      post(69, 312);
      post(175, 287);
      slab(desk, 159);
      box(189, 316, 45, 44, 0, 20, side, inside);
      box(260, 440, 54, 60, 0, 20, side, inside);
      drawers([260, 443, 135, 79], 90, 3, "bar", 1, 20);
      break;
    case 16: // Sideboard
      doors(tip, ceiling, 1);
      rack(wing, [97, 175]);
      panel(103, 261, 135, ceiling, 1, "fluted");
      returnDesk(123, "dot");
      break;
    case 17: // Open shelving grid
      shelves(bridge, ceiling, 3, -1, 0, 2, true);
      shelves([240, 338, 134, 47], ceiling, 3, 1, 0, 2, true);
      rack(left, [33, 126, 219]);
      drawers(foot, 79, 2, "curve");
      break;
    case 18: // Split level
      panel(514, 235, 61, ceiling, 1, "plain");
      doors([548, 278, 57, 32], 119, 1, 129, true);
      drawers(tip, 78, 2, "dot", 1);
      shelves(wing, ceiling, 2, 1);
      workstation({ back: "plain", finish: "curve", top: 127 });
      drawers(foot, 65, 2, "bar", 1);
      break;
    case 19: // Gallery
      panel(386, 307, 157, ceiling, -1, "plain");
      rack(bridge, [92, 179]);
      panel(116, 275, 107, ceiling, 1, "plain");
      rack(spine, [92, 179]);
      rack(left, [92, 179]);
      rack(foot, [92, 179]);
      break;
    case 20: // Fitted studio
      shelves([393, 318, 17, 149], 145, 2, -1, 103, 2);
      counter(103);
      post(332, 351);
      panel(91, 262, 145, ceiling, 1, "pegs");
      box(161, 292, 97, 27, 156, 6);
      returnDesk(103, "curve");
      break;
    default:
      throw new Error("Unknown study");
  }
  return stack.replace(
    roof,
    `  <g stroke="${line}" stroke-width="1.2" stroke-linejoin="round">\n${art}  </g>\n${roof}`,
  );
}

for (let id = 1; id <= 20; id++) {
  await writeFile(new URL(String(id).padStart(2, "0") + ".svg", output), render(id));
}
