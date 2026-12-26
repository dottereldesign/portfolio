// Cases and mats lie in the desk plane. Mouse shells are sketched in the
// projected view so the side walls of a raised mouse stay vertical.
const n = value => +value.toFixed(2);
const rect = (x, y, w, h, r, fill, sw = .66) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${fill}" stroke-width="${sw}"/>`;
const path = (d, fill) => `<path d="${d}" fill="${fill}" stroke-width="0.72"/>`;
const line = (d, stroke) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="0.55"/>`;
const group = (transform, content) => `<g transform="${transform}">${content}</g>`;

// Staggered compact layout. All the one-unit caps share one SVG definition.
function keys(p) {
  const columns = 13, pitch = 3.7, radius = .75, gap = .48;
  const rows = [[1, 1], [1.5, 1.5], [1.75, 2.25], [2, 2]].map(([l, r]) =>
    [l, ...Array(columns - l - r).fill(1), r]);
  rows.push([1.25, 1.25, 1.25, columns - 7, 1.25, 1, 1]);
  const id = "cap-1";
  const size = n(pitch - gap);
  const shape = w => `<rect width="${n(w * pitch - gap)}" height="${size}" rx="${radius}"/>`;
  let caps = `<defs><g id="${id}">${shape(1)}</g></defs>`;
  rows.forEach((row, i) => {
    let left = 0;
    for (const [j, units] of row.entries()) {
      const fill = j === 0 || j === row.length - 1 || i === 4 && j !== 3 ? p.accent : p.dark;
      const top = n(i * pitch);
      if (units === 1) caps += `<use href="#${id}" x="${n(left)}" y="${top}" fill="${fill}"/>`;
      else caps += `<g transform="translate(${n(left)} ${top})" fill="${fill}">${shape(units)}</g>`;
      left += pitch * units;
    }
  });
  return group("translate(1.7 1.55)", `<g stroke-width=".24" stroke-opacity=".58">${caps}</g>`);
}

export function peripherals(p) {
  // Equal offsets on both axes give a vertical edge in projection.
  const keyboard = rect(0, 0, 51, 21, 2.5, p.side) +
    group("translate(-1 -1)", rect(0, 0, 51, 21, 2.5, p.shell) + keys(p));
  const pad = rect(0, 0, 23, 24, 3.4, p.yellow);
  const wheel = group("translate(4.1 -4.6) rotate(-26)",
    rect(-1.99, -.93, 3.98, 1.86, .92, p.ink, .4) +
    rect(-1.53, -.86, 3.06, 1.28, .6, p.dark, .24));
  const mouse = path("M-10 0Q-10 6 -3 5.7Q2 5 9 .1L10 -3.4L4 -5Z", p.accent) +
    path("M-10 0C-9 -6 0 -8 7 -6.7C13 -5 10 -1 4 1C-3 4 -10 4 -10 0Z", p.shell) +
    line("M.4 -3.2L8 -6.1", p.ink) + wheel;
  return { keyboard, pad, mouse };
}
