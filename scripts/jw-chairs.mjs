// A common lift keeps every seat at the same height above the J. The
// seat, arms and back use separate silhouettes and material finishes.
const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const line = (d, stroke, width) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
const rail = (p, d, colour, width) => line(d, p.ink, width + 1.4) + line(d, colour, width);
const at = (x, y, content) => `<g transform="translate(${x} ${y})">${content}</g>`;
const shell = (d, bevel, face, depth = 4) =>
  at(depth, -depth, path(d, bevel)) + path(d, face);

// Five twin casters on a 32-unit radius in the projected floor plane.
function lift(p, metal) {
  const wheels = [[-1, -18.47], [30.11, -6.26], [-30.73, -5.15], [19.61, 14.6], [-17.99, 15.28]];
  return wheels.map(([x,y]) => at(x, y,
    `<ellipse cx="1.1" cy="-4.2" rx="4.3" ry="3.8" fill="${p.dark}"/>
     <ellipse cx="-1" cy="-3.6" rx="3.2" ry="3.6" fill="${p.ink}"/>`) +
    rail(p, `M0 -12Q${(x * .83).toFixed(1)} ${(y * .74 - 12).toFixed(1)} ${x} ${(y - 7).toFixed(1)}`, metal, 3.2)
  ).join("") + rail(p, "M0 -12V-32", metal, 5.5) + rail(p, "M0 -12V-19", p.dark, 7);
}

function seat(p, top, underside) {
  return path("M-41 -41V-36Q-41 -32 -34 -28L-11 -15Q0 -9 11 -15L35 -29Q41 -33 41 -38V-43Z", underside) +
    path("M-35 -49L-11 -63Q0 -69 12 -63L35 -50Q48 -42 36 -35L11 -20Q0 -14 -11 -20L-35 -34Q-47 -42 -35 -49Z", top) +
    line("M-6 -62Q1 -65 8 -61L24 -52", p.paper, .5);
}

function arm(p, style, near, metal) {
  if (style === "open") return "";
  const side = near ? 1 : -1;
  const shape = {
    blade: () => rail(p, "M-10 17L0 22V5", metal, 3) + rail(p, "M-11 11L11 -1", p.dark, 4.4),
    loop: () => rail(p, "M-14 24V11Q-14 7 -9 4L8 -5Q14 -8 14 -2V8L10 13", metal, 3.6) +
      line("M-14 19V11Q-14 7 -9 4L8 -5", p.paper, .9),
    leather: () => rail(p, "M-14 23V9L12 -5V13", metal, 3.5) + rail(p, "M-14 7L13 -7", p.dark, 6.7),
    wing: () => path("M-17 30V14Q-17 8 -10 4L8 -5Q15 -9 15 -1V11Q15 16 10 18Z", p.side) +
      rail(p, "M-14 10L10 -3", p.shell, 7),
    wrap: () => near
      ? path("M-35 3Q-14 6 4 -1Q17 -6 17 5Q17 16 6 21L-14 32Q-23 37 -28 33Z", p.side) +
        path("M-35 2Q-14 2 4 -4Q16 -8 17 2Q9 0 -2 5Q-16 12 -32 11Z", p.shell)
      : path("M-21 17Q-20 7 4 2Q17 -1 17 10Q17 19 8 24L-18 31Z", p.side) +
        path("M-21 17Q-20 4 4 0Q14 -3 17 7Q4 5 -21 17Z", p.shell),
  };
  return at(side * 26, side * 15 - 62, shape[style]());
}

// The upright plane recedes six degrees towards the back. The lower
// centre of each profile meets the rear edge of the cushion at y=52.
function form(p) {
  const d = "M-23 9C-23 -10 23 -10 23 9C23 32 13 35 19 50Q0 54 -19 50C-13 35 -23 32 -23 9Z";
  return shell(d, p.side, p.shell) +
    line("M-19 11Q-19 2 -8 1", p.paper, 1.4);
}

function slate(p) {
  return `<defs><pattern id="chair-mesh" width="2.4" height="2.4" patternUnits="userSpaceOnUse">
    <rect width="2.4" height="2.4" fill="${p.dark}" stroke="none"/>
    ${line("M0 0H2.4M0 0V2.4", p.trim, .8)}</pattern></defs>` +
    shell("M-22 4Q-22 -3 -15 -3H15Q22 -3 22 4L18 38Q17 44 11 44H-11Q-17 44 -18 38Z", p.side, p.dark) +
    path("M-19 5Q-19 0 -14 0H14Q19 0 19 5L15 36Q14 41 10 41H-10Q-14 41 -15 36Z", "url(#chair-mesh)") +
    path("M-19 27Q0 37 19 27V31Q3 35 3 44V53H-3V44Q-3 35 -19 31Z", p.trim);
}

function linen(p) {
  const d = "M-23 15Q-24 1 -11 1H11Q24 1 23 15L21 36Q20 47 10 47H-10Q-20 47 -21 36Z";
  return shell(d, p.side, p.shell, 6) +
    line("M-19 24L-20 14Q-20 4 -11 4H11Q20 4 20 14L19 24", p.paper, 1.1);
}

function alloy(p) {
  return path("M-20 -1Q0 -4 20 -1V42Q0 48 -20 42Z", p.dark) +
    rail(p, "M-19 48V5Q-19 -4 -10 -4H10Q19 -4 19 5V48", p.side, 3.3) +
    line("M-20 29V6Q-20 -5 -10 -5H9M18 5V37", p.paper, 1.1);
}

function moss(p) {
  return rail(p, "M-17 50L-21 16M17 50L21 16", p.dark, 2.8) +
    shell("M-25 13Q-26 1 0 1Q26 1 25 13L23 28Q22 34 16 33Q0 30 -16 33Q-22 34 -23 28Z",
      p.side, p.shell, 3);
}

function carbon(p) {
  const d = "M-19 -5Q-19 -15 -9 -15H9Q19 -15 19 -5L21 36Q21 48 11 48H-11Q-21 48 -21 36Z";
  return shell(d, p.ink, p.side, 5) +
    line("M-18 4Q0 7 18 4M-19 30Q0 33 19 30", p.ink, 1) +
    line("M-16 -6Q-16 -12 -10 -12H7", p.trim, .8);
}

function oak(p) {
  return path("M-9 19H9Q5 33 10 50H-10Q-5 33 -9 19Z", p.side) +
    shell("M-24 6C-24 -8 24 -8 24 6Q24 24 0 24Q-24 24 -24 6Z",
      p.side, p.shell, 3);
}

function mist(p) {
  const d = "M-24 6Q-24 -7 -10 -7H10Q24 -7 24 6Q21 41 0 44Q-21 41 -24 6Z";
  return `<g fill="${p.shell}" fill-opacity=".7">
    <path d="${d}" stroke="${p.accent}" stroke-width="2.2"/>
    ${line("M-20 6Q-20 -3 -11 -3H9", p.paper, 1.3)}</g>` +
    rail(p, "M-16 29Q0 34 0 44V53M16 29Q0 34 0 44", p.side, 2.8);
}

function clay(p) {
  return shell("M-27 27C-27 6 27 6 27 27V44Q27 54 9 54H-9Q-27 54 -27 44Z",
    p.side, p.shell, 5);
}

function ink(p) {
  return rail(p, "M0 15V52", p.dark, 5) +
    shell("M-21 4Q-21 -2 -15 -2H15Q21 -2 21 4V22Q21 28 15 28H-15Q-21 28 -21 22Z",
      p.dark, p.shell, 3);
}

export function chair(p) {
  const { shell, side, trim, dark, ink: black } = p;
  const [back, arms, top, underside, metal] = [
    [form, "open", dark, shell, side],
    [slate, "blade", dark, black, trim],
    [linen, "wing", shell, side, trim],
    [alloy, "loop", dark, side, side],
    [moss, "open", shell, side, dark],
    [carbon, "leather", dark, black, side],
    [oak, "open", trim, side, dark],
    [mist, "blade", shell, side, side],
    [clay, "wrap", shell, side, trim],
    [ink, "blade", dark, shell, dark],
  ][p.id - 1];
  return `<g stroke-width=".82" stroke-linejoin="round">
    ${lift(p, metal)}
    ${arm(p, arms, false, metal)}
    ${seat(p, top, underside)}
    ${arm(p, arms, true, metal)}
    <g transform="matrix(1 .57735 .1 1 -29 -76)">${back(p)}</g>
  </g>`;
}
