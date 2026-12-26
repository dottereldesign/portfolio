const path = (d, fill, stroke = "inherit", weight = .9) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="none"/>`;
const group = (transform, body) => `<g transform="${transform}">${body}</g>`;

function stand(p) {
  const footprint = "M-19 0a19 9 0 1 0 38 0a19 9 0 1 0 -38 0Z";
  const upright = path("M-6 -26H5V-1L0 2L-6 -1Z", p.side) + path("M-6 -24H0V2L-6 -1Z", p.shell);
  return group("translate(231 303)", path(footprint, p.side)
    + group("translate(0 -1)", path(footprint, p.side, p.side, 1.5))
    + group("translate(0 -2)", path(footprint, p.shell) + upright));
}

// A continuous curve around the glass, swept back to form the metal rim.
function panel(p) {
  const r = 3.2, depth = 3.2, x = 120, y = 55.3;
  const dy = +(depth * 1.1547).toFixed(2);
  const top = `M0 ${r}q0 -${r} ${r} -${r}Q60 -20 ${x-r} 0q${r} 0 ${r} ${r}`;
  const edge = `V${y-r}q0 ${r} -${r} ${r}`;
  const front = top + edge + `Q60 ${y-20} ${r} ${y}q-${r} 0 -${r} -${r}Z`;
  const cap = top + `l${depth} -${dy}q0 -${r} -${r} -${r}Q${60+depth} ${-20-dy} ${r+depth} ${-dy}q-${r} 0 -${r} ${r}Z`;
  const wall = `M${x} ${r}` + edge + `l${depth} -${dy}q${r} 0 ${r} -${r}V${r-dy}Z`;
  const rail = `M2 51.5Q60 32 118 51.5V${y-r}q0 ${r} -${r} ${r}Q60 ${y-20} ${2+r} ${y}q-${r} 0 -${r} -${r}Z`;
  return path(cap, p.shell) + path(wall, p.side)
    + path(front, p.ink, "none")
    + path(rail, p.shell, "none")
    + path(front, "none", p.ink)
    + dot(60, 44, .7, p.trim);
}

export function display(p, screen) {
  const radius = 2.6;
  const aperture = `M0 ${10+radius}Q0 10 ${radius} 9.5Q50 -9.5 ${100-radius} 9.5Q100 10 100 ${10+radius}V${60-radius}Q100 60 ${100-radius} 59.5Q50 40.5 ${radius} 59.5Q0 60 0 ${60-radius}Z`;
  return `${stand(p)}
    <g transform="matrix(1 .57735 0 1 154 199.55)">
      ${panel(p)}
      <clipPath id="jw-ultrawide"><path d="${aperture}"/></clipPath>
      <g transform="translate(2 -8.2) scale(1.16 .9712)" clip-path="url(#jw-ultrawide)">
        <g data-part="screen">${screen}</g>
      </g>
    </g>`;
}
