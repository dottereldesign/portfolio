// Keyboards and mats use the desk plane. Mouse shells are drawn in the
// projected view, so the sides of a raised mouse stay upright.
const n = value => +value.toFixed(2);
const rect = (x, y, w, h, r, fill, sw = .7) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}" stroke-width="${sw}"/>`;
const dot = (x, y, r, fill, sw = .65) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke-width="${sw}"/>`;
const path = (d, fill, sw = .85) => `<path d="${d}" fill="${fill}" stroke-width="${sw}"/>`;
const line = (d, stroke, sw = .7) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;
const group = (transform, content) => `<g transform="${transform}">${content}</g>`;

// Staggered modifier widths, a deep space bar and a contrasting return.
// Repeat the sculpted one-unit cap by reference instead of redrawing it.
function keybed(p, x, y, cols, pitch, radius, face, modifiers, enter, space) {
  const rows = [
    [1, 1], [1.5, 1.5], [1.75, 2.25], [2, 2],
  ].map(([left, right]) => [left, ...Array(cols - left - right).fill(1), right]);
  rows.push([1, 1, 1.25, cols - 6.25, 1, 1, 1]);
  const key = `cap-${p.id}`;
  const size = n(pitch - .5);
  const cap = width => `<rect width="${n(width)}" height="${size}" rx="${radius}"/>` +
    `<path d="M.66 .78h${n(width - 1.32)}" stroke="white" stroke-opacity=".48" fill="none"/>` +
    `<path d="M.85 ${n(size - .55)}h${n(width - 1.7)}" stroke-width=".59" stroke-opacity=".26" fill="none"/>`;
  let caps = `<defs><g id="${key}">${cap(size)}</g></defs>`;
  rows.forEach((row, i) => {
    let left = 0;
    for (const [j, width] of row.entries()) {
      const end = j === row.length - 1;
      let colour = face;
      if (!j || end || i === 4) colour = modifiers;
      if ((!i && !j) || (end && i === 2)) colour = enter;
      if (i === 4 && j === 3) colour = space;
      const pos = `x="${n(left)}" y="${n(i * pitch)}" fill="${colour}"`;
      if (width === 1) caps += `<use href="#${key}" ${pos}/>`;
      else caps += `<g fill="${colour}" transform="translate(${n(left)} ${n(i * pitch)})">${cap(width * pitch - .5)}</g>`;
      left += pitch * width;
    }
  });
  return group(`translate(${x} ${y})`,
    rect(-.4, -.4, pitch * cols + .59, pitch * 5 + .59, radius, p.ink, .3) +
    `<g stroke-width=".34">${caps}</g>`);
}

function keyboard(p) {
  const { ink, paper, shell, side, trim, accent, pop, dark } = p;
  // An equal offset on both axes lifts the top without shifting it sideways.
  const frame = (x, w, h, r, base, top, details, lift = 1.5) =>
    rect(x, 0, w, h, r, base, .92) +
    group(`translate(-${lift} -${lift})`, rect(x, 0, w, h, r, top, .85) + details);
  const knob = (x, y, radius, colour) =>
    dot(x + .6, y + .6, radius, dark) + dot(x, y, radius, colour) +
    line(`M${x} ${y}v-${n(radius * .7)}`, ink, .7);
  switch (p.id) {
    case 1: // Enamel case with colour-blocked navigation keys.
      return frame(-2, 55, 22, 3, trim, shell,
        keybed(p, 0, 1.6, 12, 3.85, .75, paper, trim, accent, pop) +
        knob(49, 4.6, 2.35, accent) + rect(47.5, 9, 3.4, 4.7, .9, trim) +
        rect(47.5, 15, 3.4, 4.7, .9, pop));
    case 2: // Short gaming board with a cross pad and two action buttons.
      return frame(-3, 56, 22, 2.4, side, shell,
        keybed(p, -1, 1.75, 10, 3.8, .55, dark, trim, accent, pop) +
        rect(38.4, 1.5, 13, 19, 2.1, dark) +
        path("M43 3h3v3h3v3h-3v3h-3V9h-3V6h3Z", paper) +
        dot(42, 17, 2.15, trim) + dot(47.5, 15.5, 2.15, accent), 2);
    case 3: // Bamboo rails and muted green caps.
      return frame(-3, 56, 22, 2.5, side, trim,
        line("M-1 3v16M.8 4v10M49 3v8m0 4v4M51 4v13", paper, .55) +
        keybed(p, 2.6, 1.7, 12, 3.8, 1.2, paper, shell, accent, side));
    case 4: // Clear, capsule-shaped ends reveal the light pipes.
      return frame(-3, 56, 21, 8, side, shell,
        line("M.5 6Q-2 11 .5 15M49 6Q52 11 49 15", trim, 2.6) +
        line("M.5 6Q-1 9 -.5 12M49 6Q51 9 50 12", paper, .9) +
        keybed(p, 3.3, 1.9, 12, 3.55, 2, trim, paper, accent, pop), 1.8);
    case 5: { // A split deck on a short hinge with separate thumb keys.
      const half = (x, angle, flip) => group(`rotate(${angle} ${x + 12} 11)`,
        frame(x, 25, 21, 3, side, shell,
          group(`translate(${x} 0) ${flip ? "translate(25 0) scale(-1 1)" : ""}`,
            Array.from({ length: 4 }, (_, row) => Array.from({ length: 6 }, (_, col) =>
              rect(1.5 + 3.75 * col, 1.3 + 3.75 * row, 3.2, 3.2, .6,
                col === 0 ? trim : col === 5 ? (row === 2 ? accent : pop) : dark, .49)).join("")).join("") +
            rect(2, 16.6, 5, 2.8, 1.2, dark) + rect(11, 16.6, 12, 2.8, 1.2, accent)), 1.4));
      return rect(18, 7, 14, 5, 1.5, dark) + half(-2, -8, false) + half(27, 8, true);
    }
    case 6: // A landscape of narrow orange, gold and teal stripes.
      return frame(-2, 54, 23, 3.6, side, shell,
        line("M.5 2h17", trim, 2) + line("M17.5 2h15", accent, 2) + line("M32.5 2h16", pop, 2) +
        keybed(p, 2.1, 4.35, 13, 3.55, .9, paper, trim, pop, accent));
    case 7: // Radio-style tuning dials and a slim level meter.
      return frame(-3, 56, 22, 2, dark, side,
        keybed(p, -1.1, 1.6, 10, 3.8, 1.8, paper, shell, accent, trim) +
        rect(38.2, 1.45, 13.1, 19, 1, shell) + knob(44.3, 6.6, 4, trim) +
        rect(40.3, 12.8, 9, 2.2, .55, pop) + line("M46 13v1.5", ink) +
        line("M41 17.5h7", dark, 1.2), 2.1);
    case 8: // Overlapping racing stripes continue from the case onto the mat.
      return frame(-3, 57, 21, 1.6, side, shell,
        path("M-2.55 18L5 .45H9L.5 20.55H-1.5Q-2.55 20.55 -2.55 19Z", trim, 0) +
        path("M43 20.55L52 .45Q53.55 .45 53.55 1.5V6L48 20.55Z", trim, 0) +
        keybed(p, 4, 1.75, 12, 3.6, .5, dark, pop, accent, trim));
    case 9:
      return frame(-3, 56, 22, 6, side, shell,
        keybed(p, .4, 2.35, 12, 3.5, 2, paper, trim, accent, pop) +
        dot(47.3, 5.8, 2.4, accent) + dot(47.3, 11.2, 1.8, pop) + dot(47.3, 16, 1.8, trim));
    case 10:
      return frame(-3, 56, 22, 1.5, dark, shell,
        keybed(p, -1.4, 1.4, 12, 3.9, .37, side, dark, trim, trim) +
        rect(46.8, 1.5, 4.4, 18.5, .65, ink) + rect(47.45, 2.2, 3.1, 7.4, .35, trim) +
        line("M48 12h2m-2 2h2m-2 2h2", pop, .85), 1);
  }
}

function pad(p) {
  const { paper, shell, side, trim, accent, pop, dark } = p;
  switch (p.id) {
    case 1:
      return rect(0, 0, 23, 24, 3, accent) + rect(1.5, 1.5, 20, 21, 2, shell, .5) +
        line("M3 19v2h6", trim, 1.4);
    case 2:
      return rect(0, 0, 23, 24, 2, dark) +
        path("M2 9V5h2V3h5V1h3v3H7v3H5v2ZM21 15v4h-2v2h-5v2h-3v-3h5v-3h2v-2Z", trim, 0) +
        rect(3, 18, 2, 2, 0, accent, 0);
    case 3:
      return path("M1 23C-2 5 5 0 22 1C26 18 17 25 1 23Z", side) +
        line("M2 22L21 2M9 14V6M12 12h8M6 18h8", shell, .95);
    case 4:
      return dot(11.5, 12, 12, trim) + dot(11.5, 12, 9.9, side, .5) +
        line("M2.5 8Q4 4 8 3M16 21q3 -1 4 -4", paper, 1.35) + dot(17, 4, 1.2, paper, 0);
    case 5:
      return path("M5 0H18L23 5V19L18 24H5L0 19V5Z", dark) +
        line("M2 7V5l3 -3h3M21 17v2l-3 3h-3", pop, 1.2) +
        line("M6 22h4", accent, 1.7);
    case 6:
      return rect(0, 0, 23, 24, 7, trim) + dot(11.5, 12, 9.4, shell, 0) + dot(11.5, 12, 6, accent, 0) +
        line("M4 17h15M6 19h11M8 21h7", pop, 1.2);
    case 7:
      return dot(11.5, 12, 12, dark) + dot(11.5, 12, 5, accent, 0) +
        line("M2 9Q4 3 9 2.5M4 10Q5 6 9 5M21 15Q19 21 14 22M19 14Q18 18 14 19", side, .55);
    case 8:
      return rect(0, 0, 23, 24, 2.5, side) +
        path("M2 23.6L13 .4H18L7 23.6ZM9 23.6L20 .4H21L10 23.6Z", trim, 0) +
        line("M15 21h5v-4", paper, 1.3);
    case 9:
      return path("M0 10C-1 4 6 -1 10 2C17 -3 23 3 21 8C26 12 24 20 18 20C15 26 6 25 5 21C-2 21 -3 14 0 10Z", trim) +
        path("M4 7Q1 3 5 4Q7 2 8 5L6 9Z", paper, 0) + dot(17, 17, 1.6, pop, 0);
    case 10:
      return path("M0 1H19L23 5V23H4L0 19Z", dark) +
        line("M2 8V3h6M21 16v5h-6M3 19h4", trim, .9) +
        line("M16 4h1m1 1h1M5 21h2", shell);
  }
}

// Each silhouette includes a lower skirt facing the viewer and a top
// shell. The centre split and wheel point up the desk toward the screen.
function mouse(p) {
  const { ink, paper, shell, side, trim, accent, pop, dark } = p;
  const wheel = (x, y, colour) => group(`translate(${x} ${y}) rotate(-25)`,
    rect(-2.2, -1.1, 4.4, 2.2, 1.1, ink, .45) +
    rect(-1.65, -.88, 3.3, 1.42, .7, colour, .28));
  const round = (rim, top) =>
    path("M-10 .3Q-10 7 -3 6Q2 5 9 0L10 -4L3 -6Z", rim) +
    path("M-10 0C-9 -6 0 -9 7 -7C13 -5 10 -1 4 1C-3 4 -10 4 -10 0Z", top) +
    line("M-8 -.8Q-6 -4 -3 -4.5", paper, .94);
  const seam = line("M-3 -7Q3 -6 4 1M2 -4L8 -6", ink, .72);
  switch (p.id) {
    case 1:
      return round(side, trim) + path("M-3 -7Q3 -6 4 1C11 -2 13 -6 7 -7Q1 -8 -3 -7Z", paper, .66) +
        line("M2 -4L8 -6", ink) + wheel(4.4, -4.7, accent);
    case 2:
      return path("M-11 -2V2L-5 6L1 5L10 -1L11 -5Z", side) +
        path("M-11 -2L-4 -7L4 -8L11 -5L9 -2L1 2L-6 3Z", trim) +
        path("M-10 -2L-4 -6L2 -1L-6 2Z", dark, .53) + line("M-2 -7L3 1M1 -4L8 -6", ink) +
        wheel(4.5, -5, accent) + dot(-4.5, -1.9, 1.15, pop, .36);
    case 3:
      return round(trim, shell) + line("M-3 -7C4 -6 4 -1 9 -2M2 -4L7 -6", ink) +
        wheel(4.4, -5.1, trim) + line("M-3 1Q-1 -1 -1 -3M-2 0h3", side);
    case 4:
      return round(side, shell) + path("M-6 0Q-3 -6 3 -6Q10 -3 3 0Q-1 2 -6 0Z", trim, .55) +
        seam + wheel(4.5, -5, accent) + dot(-1.8, -2, 1.3, pop, .45);
    case 5:
      return path("M-11 0V3Q-3 9 4 4L10 0V-4Z", side) +
        path("M-11 0L-7 -5L-1 -8L6 -7L10 -4L9 -1L1 3H-6Z", paper) +
        path("M0 -7L6 -7L10 -4L9 -1L4 1Z", trim, .7) +
        line("M2 -4L8 -6", ink) + wheel(5, -4.7, pop) + dot(-4.3, -1.8, 3.3, dark, .56) +
        dot(-4.3, -2.7, 2.8, accent, .5) + dot(-5, -3.7, .9, paper, 0);
    case 6:
      return round(trim, paper) + path("M-9 -1Q-6 -5 0 -5L3 1Q-7 5 -9 -1Z", shell, .58) +
        line("M-7 -1Q-2 -4 1 .5", trim, 1.45) + seam + wheel(4.3, -5, pop);
    case 7:
      return path("M-10 -2V2L-3 6L10 -1V-5Z", side) +
        path("M-10 -2L1 -9Q3 -10 5 -9L10 -6Q12 -5 9 -3L-2 3Z", paper) +
        path("M-3 -6L1 -9Q3 -10 5 -9L10 -6Q12 -5 9 -3L5 -1Z", trim) +
        line("M1 -3L7 -8M-7 -2l5 3M-5 -3l5 3", ink) + wheel(3.7, -5.7, pop);
    case 8:
      return path("M-11 -2V2L-6 5L0 6L7 1L11 -1V-5Z", dark) +
        path("M-11 -2L-6 -7L1 -7L4 -9L11 -5L7 -1L4 -1L-1 3L-7 2Z", shell) +
        path("M-10 -1L3 -8L6 -7L-6 2Z", trim, 0) + line("M-4 2L8 -6", paper, .68) +
        line("M-2 -7L4 -1M1 -4L8 -6", ink) + wheel(5, -5.6, accent);
    case 9:
      return round(side, shell) + seam + wheel(4.4, -5, trim) +
        path("M-4 1C-9 -1 -5 -5 -3 -3Q1 -5 0 -2Z", accent, .43);
    case 10:
      return path("M-11 0Q-9 5 -5 6L1 5L6 1L10 0V-5Z", ink) +
        path("M-11 0Q-10 -5 -3 -8L2 -7L5 -8L10 -5L8 -2Q2 -2 0 2L-5 3Z", shell) +
        path("M-11 0Q-9 -5 -3 -8L-2 -2L-5 3Z", dark, .65) +
        line("M-9 .5L-6 -4M-7 1L-4 -4", trim, .78) + line("M-2 -7L3 -1M1 -4L8 -6", ink) +
        wheel(4.7, -5.3, trim) + line("M2 2L5 0", pop);
  }
}

export function peripherals(p) {
  return { keyboard: keyboard(p), pad: pad(p), mouse: mouse(p) };
}
