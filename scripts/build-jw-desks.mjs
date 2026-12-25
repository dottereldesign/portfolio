// Build the five matched standing-desk studies with node scripts/build-jw-desks.mjs.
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
  graphite = "#464646",
  dark = "#303030",
  ink = "#191a17";
const n = (x) => +x.toFixed(2);
const xy = (x, y) => n(x) + "," + n(y);
let art;
const draw = (str) => {
  art += str + "\n";
};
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

function leg(x, y, h, base = shade, column = pearl) {
  block(x + 20, y + 12, 47, 9, 6, base, base, pearl);
  block(x, y, 14, 12, h * 0.52, base, base);
  block(x, y - h * 0.52 + 1, 12, 10, h * 0.48, column, silver);
  block(x + 16, y - h + 14, 40, 12, 7, base, base);
}

function control(x, y, black = false) {
  face(x, y, () => {
    rect(0, 0, 29, 10, 2, black ? dark : silver);
    rect(3, 2, 10, 5, 1, dark, "none");
    path("M16 6l2-2 2 2m2-2 2 2 2-2", "none", black ? paper : ink, 1);
  });
}

function pedestal(x, y, height, count) {
  at(x, y, () => {
    block(0, 0, 44, 48, 7);
    const edge = "M-55 -37L-12 -12Q0 -5 12 -12L57 -38";
    const panelHeight = height - 10;
    path(`${edge}v-${panelHeight}L0 ${-height + 4}L-55 ${-37 - panelHeight}Z`, pearl);
    for (let j = 1; j < count; j++) {
      at(0, (-panelHeight * j) / count, () => path(edge));
    }
    face(0, -8, () => {
      for (let j = 0; j < count; j++) rect(23, (-panelHeight * (j + 0.5)) / count - 2, 17, 4, 1.6, shade);
    });
  });
}

function desk(id) {
  const h = [0, 105, 109, 99, 106, 107][id];
  if (id === 1) {
    leg(167, 286, h);
    leg(60, 319, h);
    leg(260, 414, h);
    at(0, -h, () => {
      top(
        "M10 307L73 343Q79 347 86 343L146 308Q153 304 160 308L246 358Q258 365 246 372L204 396Q196 401 204 406L258 437Q266 442 274 437L337 401",
        "L337 354L128 234",
      );
      control(94, 343);
    });
  }
  if (id === 2) {
    leg(156, 284, h);
    pedestal(78, 344, h, 3);
    leg(265, 410, h);
    at(0, -h, () => {
      top(
        "M10 307L67 340Q78 346 91 339L135 313Q146 307 158 314L224 352Q236 359 223 367L185 389Q172 396 185 404L246 439Q262 448 278 439L337 405",
        "L337 352L148 243L136 250L118 239",
        8,
        pearl,
        metal,
      );
      control(284, 437);
    });
  }
  if (id === 3) {
    for (const [x, y] of [
      [148, 300],
      [48, 311],
      [256, 414],
    ]) {
      at(x, y, () => {
        rod(`M-23 ${-h - 7}V-21Q-23 -13 -17 -10L13 7Q22 12 22 2V${-h + 17}`, shade, 7);
        rod(`M-23 ${-h - 7}v47M22 ${-h + 17}v46`, paper, 9);
      });
    }
    at(0, -h, () => {
      top(
        "M10 307L66 339Q87 351 110 338C156 312 167 315 181 336L223 410Q244 447 282 425L337 393",
        "L337 355L134 238",
        12,
        pearl,
        shade,
      );
      control(116, 337);
    });
  }
  if (id === 4) {
    for (const [x, y] of [
      [166, 287],
      [54, 314],
      [269, 409],
    ]) {
      at(x, y, () => {
        block(26, 14, 58, 11, 7, steel, dark, steel);
        rod("M-19 -17L8 -55L-12 -101", steel, 12);
        rod("M17 3L-8 -51L12 -91", dark, 10);
        dot(0, -52, 7, pearl);
        dot(0, -52, 3, steel);
      });
    }
    at(0, -h, () => {
      top(
        "M10 307L75 345L89 345L161 304L229 344L229 373L198 391L198 405L260 441L274 441L337 405",
        "L337 355L302 335L302 323L152 237L142 243L122 231",
        8,
        silver,
        steel,
      );
      control(96, 345, true);
    });
  }
  if (id === 5) {
    block(77, 337, 9, 75, h - 6, silver, shade);
    block(191, 301, 8, 52, h - 6);
    pedestal(263, 444, h, 4);
    at(0, -h, () => {
      top(
        "M10 307L64 338Q78 346 98 335L138 312Q152 303 169 313L247 358Q265 368 244 380L201 405Q195 409 207 416L248 440Q262 448 279 438L337 405",
        "L337 345L142 232",
        7,
      );
      control(104, 337);
    });
  }
  return h;
}

// The small landscapes are drawn in the screen's own coordinate system.
function wallpaper(id) {
  // The displays are the only colour accents on the monochrome model.
  const coral = "#fb6144",
    aqua = "#47d1c2",
    gold = "#ffbd45",
    lilac = "#b89bff";
  rect(0, 0, 100, 60, 1, [null, "#769fff", "#282946", "#22386c", "#362160", "#ffd27a"][id], "none");
  if (id === 1) {
    dot(69, 20, 11, "#ffdc91", "none");
    path("M0 43L23 19L36 31L51 13L80 42L100 31V60H0Z", "#4158ce", "none");
    path("M36 31L51 13L65 27L52 22L47 27L46 24Z", paper, "none");
    path("M0 35L40 48L100 28V60H0Z", "#303577", "none");
    path("M0 50Q28 44 60 49T100 48V60H0Z", "#68ded5", "none");
    path("M54 52H70M19 55H41", "none", paper, 1.6);
  } else if (id === 2) {
    rect(0, 0, 100, 9, 0, "#464765", "none");
    [coral, gold, aqua].forEach((c, i) => dot(6 + i * 6, 4, 1.8, c, "none"));
    for (let i = 0; i < 7; i++) {
      const x = 9 + [0, 8, 15, 8][i % 4],
        y = 14 + 6 * i;
      rect(x, y, 11, 3, 1, [coral, lilac, aqua][i % 3], "none");
      rect(x + 15, y, 15 + ((i * 13) % 32), 3, 1, i % 2 ? paper : gold, "none");
    }
  } else if (id === 3) {
    path("M0 46H14V41H20V36H25V31H31V37H39V42H49V47H60V42H70V34H76V29H82V35H88V42H100V60H0Z", aqua, "none");
    path("M0 53H26V48H34V43H43V49H65V55H83V46H100V60H0Z", "#148582", "none");
    path("M44 12H57V16H61V27H57V31H44V27H40V16H44Z", gold, "none");
    path("M9 12h5m57 5h6m9-8h5m-70 15h6", "none", paper, 3);
  } else if (id === 4) {
    dot(58, 26, 19, "#ff875d", "none");
    for (let y = 20; y < 42; y += 5) path("M35 " + y + "h45", "none", "#362160", 2);
    path("M0 20L29 40L42 33L53 41L84 23L100 36V60H0Z", "#ca427e", "none");
    path("M0 30L34 45L74 41L100 27V60H0Z", "#240f44", "none");
    path("M0 49H100M0 55H100M12 60L44 43M38 60L51 43M69 60L59 43M93 60L66 43", "none", "#ff69c2", 1.1);
  } else {
    path("M0 56Q13 9 54 19T100 0V60H0Z", coral, "none");
    path("M0 36Q29 35 38 60H0Z", aqua, "none");
    path("M47 60Q72 13 100 29V60Z", "#234e88", "none");
    dot(36, 18, 10, paper, "none");
  }
}

function display(x, y, w, h, id, trim) {
  const mid = x + w / 2,
    base = y - (k * w) / 2 + 20;
  block(mid, base + 7, 14, 17, 3, metal, steel, trim);
  block(mid, base, 6, 9, 33, metal, steel);
  face(x - 5, y - h - 3, () => {
    rect(0, 0, w, h, 4, trim === dark ? steel : shade);
  });
  path(`M${x - 5} ${y - 5}v${-h + 5}l5 3v${h - 3}Z`, trim === dark ? steel : shade);
  face(x, y - h, () => {
    rect(0, 0, w, h, 4, trim);
    group(`translate(4 4) scale(${(w - 8) / 100} ${(h - 13) / 60})`, () => wallpaper(id));
    rect(4, 4, w - 8, h - 13, 1, "none", ink, 1.15);
    dot(w / 2, h - 4.5, 1.65, trim === dark ? paper : metal, "none");
    rect(w - 12, h - 5, 6, 1.5, 0.5, trim === dark ? pearl : ink, "none");
  });
}

function retro() {
  block(102, 299, 39, 61, 72, shade, silver, pearl);
  face(97, 221, () => {
    rect(0, 0, 68, 83, 7, pearl);
    rect(5, 6, 58, 52, 6, metal);
    group("translate(8 9) scale(.52 .77)", () => wallpaper(3));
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

function keyboard(id, colour, accent, x, y) {
  const body = id === 4 ? dark : pearl;
  flat(x, y, () => {
    rect(0, 3, 59, 19, 2, steel);
    rect(0, 0, 59, 19, 2, body);
    for (let row = 0; row < 4; row++) {
      for (let j = 0; j < 12; j++) {
        if (row === 3 && j > 2 && j < 9) continue;
        const paint = (row === 0 && j === 0) || (row === 2 && j === 11) ? accent : colour;
        rect(2 + j * 4.65, 1.9 + row * 4, row === 3 && j === 2 ? 31.4 : 3.6, 3, 0.45, paint, ink, 0.55);
      }
    }
  });
}

function mouse(x, y, body, accent) {
  at(x, y, () => {
    flat(0, 0, () => rect(-11, -13, 22, 26, 4, accent));
    group("rotate(-56)", () => {
      oval(0, 2, 7.5, 12, shade);
      rect(-7, -12, 14, 22, 6, body);
      path("M0 -12V-3M-7 -3H7");
      rect(-1.4, -10, 2.8, 5, 1, accent);
    });
  });
}

function tower(id, x, y, h, l, r, body, accent) {
  const gaming = id === 4;
  block(x, y, l, r, h, gaming ? graphite : silver, body, body);
  face(x, y - h, () => {
    if (gaming) {
      for (const cy of [18, 46, 74]) {
        dot(r / 2, cy, 13.4, ink, ink);
        dot(r / 2, cy, 10.8, "none", cy === 46 ? metal : accent);
        for (let i = 0; i < 6; i++)
          group(`translate(${r / 2} ${cy}) rotate(${i * 60})`, () =>
            path("M0 0Q-8 -3 -4 -8Q0 -10 0 0", steel, "none"),
          );
        dot(r / 2, cy, 3, accent);
      }
    } else if (id === 3) {
      rect(4, 7, r - 8, 13, 1, pearl);
      rect(7, 12, r - 14, 3, 0, dark);
      rect(4, 23, r - 8, 9, 1, shade);
      dot(9, 41, 3, accent);
      for (let i = 0; i < 4; i++) path("M7 " + (h - 19 + i * 4) + "h" + (r - 14));
    } else {
      dot(r - 9, 10, 3, accent);
      rect(6, 9, 7, 2, 0.7, dark);
      for (let row = 0; row < Math.floor((h - 24) / 6); row++)
        for (let a = 7; a < r - 4; a += 5) dot(a, h - 7 - row * 6, 1.35, steel, "none");
    }
  });
  face(
    x - l,
    y - h - l * k,
    () => {
      if (gaming) {
        rect(4, 5, l - 8, h - 10, 2, ink);
        rect(10, 14, 20, 19, 2, steel);
        rod("M21 20V10Q21 7 30 9V35", accent, 1.6);
        rect(8, 43, l - 13, 9, 2, accent);
        rect(8, h - 22, l - 16, 11, 1, steel);
      } else if (id === 2) {
        dot(l / 2, h / 2, 14, dark);
        dot(l / 2, h / 2, 11, "none", accent);
        dot(l / 2, h / 2, 4, accent);
      } else {
        for (let i = 0; i < 5; i++) path("M8 " + (h - 10 - i * 4) + "h" + (l - 18), "none", steel, 1.5);
      }
    },
    1,
  );
}

// The embedded image follows the page's color-scheme, even on a saved dark theme.
// Coordinates are relative to the lamp base. Aim each shade at its own pool of light.
function lampLight(id) {
  const [x, y, tilt, beam, poolX] = [
    null,
    [27, -76, -32, "M12 -66L42 -85L118 -16Q94 14 39 8Z", 75],
    [7, -71, 0, "M-10 -71H24L64 0Q34 23 -16 4Z", 26],
    [6, -65, 0, "M-14 -65H26L68 1Q31 24 -16 4Z", 29],
    [11, -82, 27, "M-6 -91L27 -74L90 -7Q59 19 4 10Z", 48],
    [0, -52, 0, "M-21 -52H21L57 -1Q35 20 -20 3Z", 21],
  ][id];
  draw(`<style>.lit { display: none } @media (prefers-color-scheme: dark) { .lit { display: inline } }</style>
<defs>
  <linearGradient id="beam" x2="0" y2="1">
    <stop stop-color="${paper}" stop-opacity=".87"/>
    <stop offset="1" stop-color="${silver}" stop-opacity=".06"/>
  </linearGradient>
  <radialGradient id="glow">
    <stop stop-color="${paper}"/>
    <stop offset=".3" stop-color="${paper}" stop-opacity=".72"/>
    <stop offset="1" stop-color="${silver}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="pool">
    <stop stop-color="${paper}" stop-opacity=".9"/>
    <stop offset=".5" stop-color="${paper}" stop-opacity=".45"/>
    <stop offset="1" stop-color="${paper}" stop-opacity="0"/>
  </radialGradient>
</defs>
<g class="lit" stroke="none">
  <path d="${beam}" fill="url(#beam)"/>
  <ellipse cx="${poolX}" cy="0" rx="46" ry="18" fill="url(#pool)"/>
</g>`);
  // The shade sits between the beam and the bright bulb.
  return () =>
    group(
      `translate(${x},${y}) rotate(${tilt})`,
      () => {
        oval(0, 8, 39, 30, "url(#glow)", "none");
        if (id === 4) path("M-18 0H18", "none", paper, 4);
        else oval(0, 1, id === 5 ? 17 : 14, 4, paper, "none");
      },
      'class="lit"',
    );
}

function lamp(id) {
  at(36, 306, () => {
    const bulb = lampLight(id);
    oval(0, 0, 15, 8, shade);
    oval(0, -3, 15, 8, pearl);
    if (id === 1) {
      rod("M0 -6L-15 -51L12 -99", graphite, 6);
      rod("M-7 -11L-22 -51L6 -100", silver, 2);
      for (const [x, y] of [
        [0, -6],
        [-18, -51],
        [10, -99],
      ]) {
        dot(x, y, 5, graphite);
        dot(x, y, 1.8, pearl);
      }
      at(14, -96, () =>
        group("rotate(-32)", () => {
          rect(-5, -6, 10, 14, 3, graphite);
          path("M-18 24Q-15 4 0 4Q15 4 18 24Z", graphite);
          oval(0, 24, 18, 6, pearl);
          oval(0, 24, 7, 3, silver);
        }),
      );
    } else if (id === 2) {
      rod("M0 -6V-73Q0 -84 11 -84", metal, 5);
      path("M-11 -72L-9 -87Q-6 -98 7 -94L26 -87L24 -70Z", dark);
      oval(7, -71, 18, 4, pearl);
      path("M-5 -71v24");
      dot(-5, -46, 2, silver);
    } else if (id === 3) {
      rod("M0 -4Q-31 -66 5 -84", steel, 5);
      path("M-14 -64Q-17 -88 4 -89Q24 -90 27 -66Z", silver);
      oval(6, -65, 21, 6, paper);
      oval(6, -64, 8, 4, silver);
    } else if (id === 4) {
      rod("M0 -5L-10 -64L-3 -95", dark, 6);
      rod("M-5 -95L30 -77", steel, 9);
      rod("M-6 -91L27 -74", silver, 3);
    } else {
      path("M-12 -5Q-3 -24 -5 -52H5Q3 -24 12 -5Q0 3 -12 -5Z", graphite);
      oval(0, -52, 22, 8, pearl);
      path("M-22 -52C-20 -87 20 -87 22 -52Q0 -41 -22 -52Z", graphite);
      path("M-14 -60Q-12 -66 -7 -68", "none", paper, 2);
    }
    bulb();
  });
}

function setup(id) {
  const accent = [null, graphite, metal, steel, pearl, dark][id];
  if (id === 1) {
    path("M163 280C139 265 192 264 156 251L140 246");
    display(60, 296, 102, 67, 1, paper);
  }
  if (id === 2) {
    display(112, 266, 66, 51, 2, dark);
    display(54, 299, 54, 67, 5, pearl);
  }
  if (id === 3) {
    path("M171 286C151 274 186 268 173 255L152 247");
    retro();
  }
  if (id === 4) {
    display(53, 304, 121, 56, 4, dark);
    flat(60, 312, () => rect(0, 0, 103, 29, 5, dark));
  }
  if (id === 5) display(66, 301, 92, 78, 5, pearl);
  keyboard(id, id === 4 ? steel : paper, accent, id === 3 ? 90 : 79, id === 3 ? 316 : 305);
  mouse(id === 3 ? 179 : 172, id === 3 ? 292 : 286, id === 4 ? dark : paper, accent);
  lamp(id);
  const cases = [
    null,
    [265, 418, 46, 38, 75],
    [264, 413, 49, 43, 63],
    [262, 409, 50, 38, 75],
    [271, 427, 52, 39, 92],
    [266, 419, 38, 48, 41],
  ];
  const [x, y, l, r, h] = cases[id];
  tower(id, x, y, h, l, r, id === 4 ? dark : pearl, accent);
}

function render(id, equipped) {
  art = "";
  const h = desk(id);
  if (equipped) at(0, -h, () => setup(id));
  return source.replace(
    roof,
    `<g stroke-linejoin="round" stroke-linecap="round" stroke-width="1.3">\n${art}</g>\n${roof}`,
  );
}
for (let id = 1; id <= 5; id++)
  for (const equipped of [false, true]) {
    await writeFile(new URL(`0${id}${equipped ? "-pc" : ""}.svg`, out), render(id, equipped));
  }
