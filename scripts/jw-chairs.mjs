const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const line = (d, stroke, width) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
const rail = (p, d, colour, width) => line(d, p.ink, width + 1.4) + line(d, colour, width);
const at = (x, y, content) => `<g transform="translate(${x} ${y})">${content}</g>`;

// Five twin casters on a 32-unit radius in the projected floor plane.
function lift(p) {
  const wheels = [[-1, -18.47], [30.11, -6.26], [-30.73, -5.15], [19.61, 14.6], [-17.99, 15.28]];
  return wheels.map(([x,y]) => at(x, y,
    `<ellipse cx="1.1" cy="-4.2" rx="4.3" ry="3.8" fill="${p.dark}"/>
     <ellipse cx="-1" cy="-3.6" rx="3.2" ry="3.6" fill="${p.ink}"/>`) +
    rail(p, `M0 -12Q${(x * .83).toFixed(1)} ${(y * .74 - 12).toFixed(1)} ${x} ${(y - 7).toFixed(1)}`, p.side, 3.2)
  ).join("") + rail(p, "M0 -12V-32", p.side, 5.5) + rail(p, "M0 -12V-19", p.dark, 7);
}

function seat(p) {
  return path("M-41 -41V-36Q-41 -32 -34 -28L-11 -15Q0 -9 11 -15L35 -29Q41 -33 41 -38V-43Z", p.shell) +
    path("M-35 -49L-11 -63Q0 -69 12 -63L35 -50Q48 -42 36 -35L11 -20Q0 -14 -11 -20L-35 -34Q-47 -42 -35 -49Z", p.dark) +
    line("M-6 -62Q1 -65 8 -61L24 -52", p.paper, .5);
}

function back(p) {
  const d = "M-23 9C-23 -10 23 -10 23 9C23 32 13 35 19 50Q0 54 -19 50C-13 35 -23 32 -23 9Z";
  return at(4, -4, path(d, p.side)) + path(d, p.shell) +
    line("M-19 11Q-19 2 -8 1", p.paper, 1.4);
}

export function chair(p) {
  return `<g stroke-width=".82" stroke-linejoin="round">
    ${lift(p)}
    ${seat(p)}
    <g transform="matrix(1 .57735 .1 1 -29 -76)">${back(p)}</g>
  </g>`;
}
