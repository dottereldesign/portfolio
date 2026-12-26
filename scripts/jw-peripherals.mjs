// Cases and mats lie in the desk plane. Mouse shells are sketched in the
// projected view so the side walls of a raised mouse stay vertical.
const n = value => +value.toFixed(2);
const rect = (x, y, w, h, r, fill, sw = .66) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}" stroke-width="${sw}"/>`;
const dot = (x, y, r, fill, sw = .55) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke-width="${sw}"/>`;
const path = (d, fill, sw = .72) => `<path d="${d}" fill="${fill}" stroke-width="${sw}"/>`;
const line = (d, stroke, sw = .55) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;
const group = (transform, content) => `<g transform="${transform}">${content}</g>`;

// Staggered compact layout. All the one-unit caps share one SVG definition.
function keys(p, x, y, columns, pitch, radius, cap, modifier = cap, gap = .48) {
  const rows = [[1, 1], [1.5, 1.5], [1.75, 2.25], [2, 2]].map(([l, r]) =>
    [l, ...Array(columns - l - r).fill(1), r]);
  rows.push([1.25, 1.25, 1.25, columns - 7, 1.25, 1, 1]);
  const id = `cap-${p.id}`;
  const size = n(pitch - gap);
  const shape = w => `<rect width="${n(w * pitch - gap)}" height="${size}" rx="${radius}"/>`;
  let caps = `<defs><g id="${id}">${shape(1)}</g></defs>`;
  rows.forEach((row, i) => {
    let left = 0;
    for (const [j, units] of row.entries()) {
      const fill = j === 0 || j === row.length - 1 || i === 4 && j !== 3 ? modifier : cap;
      const top = n(i * pitch);
      if (units === 1) caps += `<use href="#${id}" x="${n(left)}" y="${top}" fill="${fill}"/>`;
      else caps += `<g transform="translate(${n(left)} ${top})" fill="${fill}">${shape(units)}</g>`;
      left += pitch * units;
    }
  });
  return group(`translate(${x} ${y})`, `<g stroke-width=".24" stroke-opacity=".58">${caps}</g>`);
}

function keyboard(p) {
  const { ink, paper, shell, side, trim, accent, pop, dark } = p;
  // Equal offsets on both axes give a vertical edge in projection.
  const frame = (x, w, h, r, lift, base, top, details) =>
    rect(x, 0, w, h, r, base) +
    group(`translate(-${lift} -${lift})`, rect(x, 0, w, h, r, top) + details);
  const functionRow = (x, y, pitch, count, colour) =>
    Array.from({ length: count }, (_, i) => rect(x + pitch * i, y, pitch - .55, 1.9, .42, colour, .18)).join("");

  switch (p.id) {
    case 1: // Form · five rows of graphite chiclets on a thin porcelain rim.
      return frame(0, 51, 21, 2.5, 1, side, shell,
        keys(p, 1.7, 1.55, 13, 3.7, .75, dark, accent));
    case 2: // Slate · a separate navigation column and rotary encoder.
      return frame(-2, 55, 21, 1.8, 1.52, ink, dark,
        keys(p, -.3, 1.5, 13, 3.7, .54, side, shell) +
        dot(49.6, 4.05, 2.16, side) + dot(49.2, 3.55, 2.16, trim) +
        line("M49.2 3.55V2.2", dark, .48) +
        [8, 12, 16].map(y => rect(47.8, y, 3.1, 3, .55, shell, .32)).join(""));
    case 3: // Linen · a felt wrist strip set into the warm white lower lip.
      return frame(0, 51, 23, 3.2, 1.15, side, shell,
        keys(p, 1.9, 1.5, 14, 3.4, .85, paper, shell) +
        rect(1.8, 19.3, 47.5, 2.45, 1.2, side, .36) +
        line("M3.5 20h44", shell, .36));
    case 4: // Alloy · full-width function strip on a shallow metal body.
      return frame(-1.5, 54.3, 22.3, 1.7, .66, side, shell,
        functionRow(.15, 1.3, 3.45, 15, accent) +
        keys(p, .15, 4.3, 15, 3.45, .42, dark, dark, .64));
    case 5: { // Moss · splayed left/right wells on a recessed centre hinge.
      const half = (x, tilt, mirror) => {
        const rows = Array.from({ length: 4 }, (_, i) =>
          Array.from({ length: 6 }, (_, j) =>
            rect(1.55 + j * 3.7, 1.35 + i * 3.75, 3.1, 3.15, .85, j ? paper : trim, .26)).join("")).join("");
        const thumbs = rect(1.6, 16.4, 7, 3.15, .9, trim, .26) +
          rect(10.6, 16.4, 12.5, 3.15, 1.35, trim, .26);
        return group(`rotate(${tilt} ${x + 12.5} 10)`, frame(x, 25, 21, 3, 1, side, shell,
          group(`translate(${x} 0)${mirror ? " translate(25 0) scale(-1 1)" : ""}`, rows + thumbs)));
      };
      return rect(20, 7, 11, 6, 1, accent) + half(-1.5, -7, false) + half(27, 7, true);
    }
    case 6: // Carbon · weighted high-profile case with a recessed strip.
      return frame(-1, 53, 22.8, 1.4, 1.8, ink, dark,
        rect(.7, 1.1, 49.5, 1.6, .5, ink, .25) + dot(48.6, 1.9, .44, pop, 0) +
        keys(p, 1, 3.8, 14, 3.55, .47, shell, side));
    case 7: // Oak · pale ceramic caps set into two wooden cheek rails.
      return frame(-1, 54, 21.5, 2.1, 1.65, side, shell,
        rect(2.1, .35, 47.8, 20.8, .85, dark, .42) +
        keys(p, 3.45, 1.65, 12, 3.8, .69, paper, trim) +
        line("M.5 3v15M51.45 5v11", side, .36));
    case 8: // Mist · a translucent edge surrounds the inset key tray.
      return frame(-1, 53, 22, 3, 1.05, side, shell,
        rect(.4, 1.35, 50.2, 19.3, 2, trim, .28) +
        line("M1 1Q.2 1 -.15 2.7V16", paper, .6) +
        keys(p, 1.65, 2.6, 14, 3.45, .8, paper, shell));
    case 9: // Clay · softened corners and rounded dished keys.
      return frame(1, 49, 22, 5.2, 1.3, side, shell,
        keys(p, 3.7, 2.1, 12, 3.68, 1.5, trim, paper, .52));
    case 10: // Ink · close-set white keys on a frameless dark deck.
      return frame(2.5, 46, 19.8, 1.5, .94, trim, ink,
        keys(p, 3.8, 1.05, 12, 3.65, .48, shell, side, .42));
  }
}

function pad(p) {
  const { paper, shell, side, trim, accent, dark } = p;
  switch (p.id) {
    case 1: return rect(0, 0, 23, 24, 3.4, side);
    case 2: return rect(-.35, .6, 23.8, 23, 2.2, dark) + rect(.7, 1.65, 21.7, 20.9, 1.65, side, .32);
    case 3: return rect(-.5, -.5, 24, 25, 4, trim) +
      `<g stroke-dasharray=".8 1.05" stroke="${shell}">${rect(.95, .95, 21.1, 22.1, 3, "none", .4)}</g>`;
    case 4: return rect(.65, 0, 21.7, 24, 1.4, trim);
    case 5: return dot(11.5, 12, 12, accent);
    case 6: return path("M2 0H21L23 2V22L21 24H2L0 22V2Z", dark);
    case 7: return rect(0, -.2, 23, 24.5, 3.3, dark) + line("M4 22.5h15", accent, .48);
    case 8: return rect(0, 0, 23, 24, 5, side) + rect(1.2, 1.2, 20.6, 21.6, 4, shell, .25) +
      line("M2 6Q2 2 6 2", paper, .74);
    case 9: return rect(0, 0, 23, 24, 9, trim);
    case 10: return rect(.5, .5, 22, 23, 1.5, dark);
  }
}

// The wheel follows the long axis of the mouse, towards the monitor.
function mouse(p) {
  const { ink, paper, shell, side, trim, accent, dark } = p;
  const wheel = (x, y, colour) => group(`translate(${x} ${y}) rotate(-26)`,
    rect(-1.99, -.93, 3.98, 1.86, .92, ink, .4) +
    rect(-1.53, -.86, 3.06, 1.28, .6, colour, .24));
  switch (p.id) {
    case 1:
      return path("M-10 0Q-10 6 -3 5.7Q2 5 9 .1L10 -3.4L4 -5Z", accent) +
        path("M-10 0C-9 -6 0 -8 7 -6.7C13 -5 10 -1 4 1C-3 4 -10 4 -10 0Z", shell) +
        line("M.4 -3.2L8 -6.1", ink) + wheel(4.1, -4.6, dark);
    case 2:
      return path("M-10 -1C-11 5 -6 7 0 5L9 .4L10 -4Z", ink) +
        path("M-10 0C-10 -4 -7 -7 -2 -8.5L6 -8Q11 -7 10 -4Q9 -1 5 0L-3 3Q-10 4 -10 0Z", dark) +
        path("M-2 -8.5L6 -8Q11 -7 10 -4L5 0Q4 -4 -2 -8.5Z", shell, .47) +
        line("M2 -4L8 -7", ink) + wheel(4.8, -5.5, trim) +
        line("M-7 -3Q-6 -5 -3 -6", side, .75);
    case 3:
      return path("M-9 0Q-9 6 -2 5.7Q4 4 8 0L9 -3Z", accent) +
        path("M-9 0C-8 -6 2 -9 7 -6C13 -2 4 2 -2 3Q-8 4 -9 0Z", shell) +
        line("M-2 -6.55Q2 -5.4 4 .8M1 -3.7L7 -6", accent) + wheel(4.4, -5, trim);
    case 4:
      return path("M-11 .1Q-10 5 -4 5L8 -.6Q11 -2 10 -4Z", side) +
        path("M-11 .1Q-9 -4 -2 -6Q7 -8 10 -4Q11 -2 2 1Q-7 5 -11 .1Z", paper) +
        line("M-8 -.6Q-3 -4 4 -4.9", shell, .9);
    case 5:
      return path("M-9 0C-9 7 1 8 8 0L9 -3Z", side) +
        path("M-9 0C-9 -6 2 -10 7 -7.4C14 -4 4 3 -2 3Q-8 3 -9 0Z", shell) +
        line("M-1 -3L7 -7", dark, .46) + wheel(3.85, -5.45, paper);
    case 6:
      return path("M-11 -1Q-12 3 -7 5L-2 6L5 2Q7 1 10 1L11 -4Z", ink) +
        path("M-11 -1C-9 -7 -6 -10 -1 -10L5 -8Q12 -7 11 -4L7 -.6Q4 -1 1 1L-4 3Q-11 3 -11 -1Z", shell) +
        path("M-11 -1Q-9 -8 -1 -10Q-4 -8 -2 -3L-4 3Q-11 3 -11 -1Z", side, .48) +
        line("M-1 -10Q4 -6 5 -.5M2 -4.8L9 -7", ink, .52) +
        wheel(5.3, -5.8, accent) + line("M-6 -1L-4 -4", trim, .7);
    case 7:
      return path("M-10 -.6Q-10 4 -4 5L0 4L9 -.4L10 -4Z", accent) +
        path("M-10 -.6Q-9 -5 -3 -7L3 -8Q12 -7 10 -3L3 .8Q-6 5 -10 -.6Z", shell) +
        path("M-3 -7L3 -8Q12 -7 10 -3L3 .8Q3 -3 -3 -7Z", trim, .49) +
        line("M1 -4L8 -7", dark) + wheel(4.5, -5.5, dark);
    case 8:
      return path("M-10 .4C-10 6 -1 6 5 2L10 -1V-4Z", side) +
        path("M-10 .4C-10 -5 2 -9 8 -6L10 -4C11 -1 -2 5 -7 3Q-10 2 -10 .4Z", shell) +
        line("M-8 0Q-4 -4 1 -4.5", paper, 1.1) + line("M.5 -3L8 -6", accent, .52) +
        wheel(4.25, -4.6, trim);
    case 9:
      return path("M-9 0C-10 7 2 8 8 .5L9 -3Z", side) +
        path("M-9 0C-10 -6 -1 -10 6 -8C15 -4 5 4 -3 3.8Q-8 3.5 -9 0Z", shell) +
        line("M-3 -8Q2 -6 5 1.7M1.5 -4.5L7.5 -7", dark, .49) + wheel(4, -5.6, trim);
    case 10:
      return path("M-10 0Q-9 6 -3 5L8 0Q10 -1 10 -4Z", side) +
        path("M-10 0C-9 -6 4 -9 9 -5Q12 -3 6 0L-3 3Q-10 4 -10 0Z", paper) +
        wheel(4.5, -4.6, ink);
  }
}

export function peripherals(p) {
  return { keyboard: keyboard(p), pad: pad(p), mouse: mouse(p) };
}
