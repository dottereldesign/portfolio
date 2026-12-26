// Local origin is the lift's floor contact. Screen-right and screen-left
// strokes of the seat run at +/- 30 degrees in the J's plane.
const round = n => +n.toFixed(2);
const row = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");
const pair = draw => draw(-1) + draw(1);
const translate = (x, y, art) => `<g transform="translate(${x} ${y})">${art}</g>`;
const line = (d, colour, width) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}"/>`;
const panel = (d, colour) => `<path d="${d}" fill="${colour}"/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke-width=".9"/>`;
const tube = (p, d, colour, width) => line(d, p.ink, width + 2) + line(d, colour, width);

// Keep the arm nearest the viewer in front of the cushion. The opposite
// arm runs behind it. Each elbow terminates inside the underside frame.
function arm(p, side, style) {
  const designs = {
    pad: () => tube(p, "M-10 18L0 23V6", p.side, 4) +
      tube(p, "M-10 12L11 0", p.dark, 6) + line("M-9 10L10 -.9", p.id === 10 ? p.trim : p.accent, 2.1),
    sport: () => tube(p, "M-10 17L1 22L7 0", p.dark, 5) +
      tube(p, "M-10 8L9 -2", p.accent, 7) + line("M-6 4L6 -2", p.paper, 1.4),
    loop: () => tube(p, "M-14 23V12L-11 7L7 -3Q16 -7 13 5L7 17", p.trim, 4.8) +
      line("M-7 3L7 -5", p.paper, 1.1),
    bolster: () => panel("M-11 26V8Q-11 4 -6 1L9 -7Q16 -10 16 -2V9Q16 13 11 16Z", p.side) +
      tube(p, "M-10 6L12 -6", p.trim, 8) + line("M-10 4L8 -6", p.paper, 1.4),
  };
  return translate(side * 26, round(side * 15 - 62), designs[style]());
}

function lift(p) {
  const frame = [2, 8, 10].includes(p.id) ? p.dark : p.shell;
  const hub = p.id === 10 ? p.trim : p.pop;
  const castors = Array.from({ length: 5 }, (_, i) => {
    const a = (i / 5 - .055) * Math.PI * 2;
    return { x: round(32 * Math.cos(a)), y: round(32 * Math.sin(a) / Math.sqrt(3)) };
  }).sort((a,b) => a.y - b.y);
  return castors.map(({x, y}) =>
    translate(x, y, `<ellipse cx="1" cy="-4.8" rx="4.9" ry="4" fill="${p.dark}"/>
      <ellipse cx="-1.5" cy="-4" rx="3.6" ry="4" fill="${p.ink}"/>
      <ellipse cx="-1.5" cy="-4" rx="1.8" ry="2.1" fill="${hub}" stroke="none"/>`) +
    tube(p, `M0 -11Q${round(x*.85)} ${round(y*.7 - 12)} ${x} ${round(y - 8)}`, frame, 4.3)
  ).join("") + tube(p, "M0 -11V-32", p.side, 6.5) +
    tube(p, "M0 -11V-19", p.dark, 9) + line("M-4 -16Q0 -14 4 -16", p.accent, 2.2) +
    tube(p, "M9 -31L18 -23H23", p.ink, 1.3) + tube(p, "M20 -23H25", p.pop, 3);
}

function cushion(p, top, side, piping) {
  return panel("M-42 -43V-35Q-42 -32 -35 -28L-10 -14Q0 -8 11 -14L37 -29Q43 -32 43 -36V-43Z", side) +
    panel("M-37 -49L-11 -64Q0 -70 12 -64L37 -50Q49 -43 38 -36L10 -20Q0 -15 -11 -20L-37 -35Q-48 -42 -37 -49Z", top) +
    line("M-7 -16Q0 -12 10 -18L39 -35", piping, 1.35) +
    line("M-4 -64Q2 -66 8 -63L22 -55", p.paper, 1.4);
}

// Offset the upholstered front away from the viewer to reveal thickness
// across the top and right edges of the backrest.
const shell = (d, front, back, depth = 5) =>
  translate(depth, -depth, panel(d, front)) + panel(d, back);

function studio(p) {
  const d = "M-25 9Q-25 -4 -12 -4H12Q25 -4 25 9L21 31Q19 41 9 41H-9Q-19 41 -21 31Z";
  return tube(p, "M0 33V53", p.dark, 7) + shell(d, p.side, p.paper) +
    panel("M-21 9Q-21 1 -12 1H12Q21 1 21 9L17 30Q16 36 9 36H-9Q-16 36 -17 30Z", p.trim) +
    line("M-18 12Q-18 4 -10 4H8", p.paper, 1.6) +
    row(3, j => row(3 - (j % 2), i => dot((i-1)*10+(j%2)*5, 12+j*8, 2.8, p.dark))) +
    panel("M-12 36Q0 40 12 36L10 42H-10Z", p.side) +
    dot(0, 40, 4, p.accent) + dot(0, 40, 1.6, p.pop);
}

function arcade(p) {
  const d = "M-18 -10Q-17 -15 -12 -15H12Q17 -15 18 -10L19 0L26 6L23 23L18 30L18 46L9 51H-9L-18 46L-18 30L-23 23L-26 6L-19 0Z";
  return shell(d, p.trim, p.side) +
    panel("M-13 -9H13V-2L9 2H-9L-13 -2Z", p.accent) +
    pair(s => `<g transform="scale(${s} 1)">
      ${panel("M19 0L26 6L23 23L16 30L12 26L17 16Z", p.trim)}
      ${line("M20 8L18 17", p.paper, 1.4)}
      ${panel("M15 31L19 35V46L9 51L6 44Z", p.accent)}
    </g>`) +
    // Joystick patch stitched into the central bolster.
    tube(p, "M-1 23L-4 14", p.paper, 2.8) + dot(-4, 12, 5.4, p.trim) +
    line("M-7 11L-5 9", p.paper, 1.3) + dot(6, 20, 2.2, p.accent) +
    panel("M-9 22H9L11 28H-11Z", p.pop) + line("M-5 36H5M-3 40H3", p.trim, 2);
}

function matcha(p) {
  const rail = "M-23 4Q0 -2 23 4";
  return pair(s => tube(p, `M${s*17} 50L${s*21} 6`, p.trim, 4.8)) +
    row(5, i => translate((i-2)*8.7, 0,
      panel("M-3.2 4H3.2L2.5 38H-2.5Z", p.shell) +
      line("M-1 10L-1 29", p.side, 1.1))) +
    tube(p, "M-19 36Q0 39 19 36", p.trim, 7) +
    shell("M-26 2Q-26 -2 -22 -3Q0 -9 22 -3Q26 -2 26 2V11Q0 5 -26 11Z", p.side, p.trim, 3) +
    line(rail, p.paper, 1) + pair(s => dot(s*20, 36, 1.4, p.pop));
}

function jelly(p) {
  const d = "M-27 14C-27 -17 27 -15 27 14C27 31 16 42 0 42C-16 42 -27 31 -27 14Z";
  return tube(p, "M0 28V54", p.trim, 11) + shell(d, p.side, p.shell) +
    panel("M-22 14C-22 -7 22 -8 22 14S-22 41 -22 14Z", p.trim) +
    `<ellipse cy="15" rx="14" ry="11.5" fill="${p.dark}"/>` +
    panel("M-13 16Q-7 8 1 15T13 15C13 29 -12 29 -13 16Z", p.accent) +
    line("M-19 7Q-15 1 -9 1M-5 0H-3", p.paper, 2.6) +
    dot(-7, 11, 2.3, p.paper) + dot(7, 20, 1.5, p.paper) +
    line("M-10 35Q0 39 11 34", p.side, 2);
}

function lunar(p) {
  const d = "M-23 12Q-23 4 -14 4H14Q23 4 23 12L19 41Q18 48 12 48H-12Q-18 48 -19 41Z";
  return pair(s => tube(p, `M${s*7} -3V9`, p.dark, 3)) +
    shell("M-17 -9Q-17 -14 -11 -14H11Q17 -14 17 -9V-4Q17 0 11 0H-11Q-17 0 -17 -4Z", p.dark, p.trim, 3) +
    line("M-12 -9H0", p.paper, 1.6) + shell(d, p.side, p.paper) +
    pair(s => `<g transform="scale(${s} 1)">
      ${panel("M17 17H22L19 41Q19 46 14 47L10 43Z", p.shell)}
      ${line("M17 28L15 37", p.trim, 2)}
    </g>`) +
    dot(0, 22, 13.7, p.accent) + dot(0, 22, 10, p.dark) + dot(0, 22, 6.2, p.trim) +
    line("M-4 19L-1 17", p.paper, 2) + line("M-5 42H5", p.dark, 2.6);
}

function sunset(p) {
  const d = "M-28 19Q-30 5 -11 4H11Q30 5 28 19L22 39Q18 48 0 48Q-18 48 -22 39Z";
  return shell(d, p.side, p.trim, 4) +
    panel("M-24 18Q-25 8 -10 8H10Q25 8 24 18L19 36Q16 43 0 43Q-16 43 -19 36Z", p.accent) +
    pair(s => `<g transform="scale(${s} 1)">
      ${line("M15 10L8 25L12 40M8 25L21 27", p.side, 1.15)}
      ${dot(8, 25, 2.5, p.pop)}
    </g>`) + line("M-15 12Q-10 10 2 11", p.paper, 1.7) +
    line("M-10 46Q0 48 10 46", p.dark, 1);
}

function hifi(p) {
  const d = "M-22 3Q-22 -5 -14 -5H14Q22 -5 22 3V33Q22 39 15 39H-15Q-22 39 -22 33Z";
  return pair(s => tube(p, `M${s*14} 26V50`, p.pop, 3)) + shell(d, p.side, p.trim) +
    row(5, i => `<rect x="-19" y="${i*7.5-2}" width="38" height="8" rx="3.6" fill="${p.accent}" stroke-width=".9"/>` +
      line(`M-14 ${i*7.5}H8`, p.side, .9)) +
    pair(s => dot(16*s, 36, 1.4, p.pop)) + tube(p, "M-6 35H6", p.pop, 2.5);
}

function rally(p) {
  const d = "M-16 -9L-11 -15H11L16 -9L17 -2L27 7L24 21L18 32L20 47L12 50H-12L-20 47L-18 32L-24 21L-27 7L-17 -2Z";
  return shell(d, p.side, p.trim) +
    panel("M-7 -15H7V50H-7Z", p.pop) +
    pair(s => `<g transform="scale(${s} 1)">
      ${panel("M27 7L24 21L18 32L12 32L20 10Z", p.dark)}
      ${panel("M14 35H19L20 47L12 50Z", p.accent)}
      ${tube(p, "M5 3L12 6", p.dark, 3.4)}
      ${line("M16 28L21 15", p.pop, 1.7)}
    </g>`) + dot(0, 22, 11.4, p.paper) +
    line("M-7 18Q-4 14 -2 18V26Q-4 30 -7 26ZM2 19Q2 15 7 17V20L3 22L2 25Q2 29 7 27V24L3 22Z", p.dark, 2.4);
}

function candy(p) {
  const d = "M-24 22C-31 13 -27 1 -15 1C-11 -12 10 -12 15 1C28 1 31 14 24 22Q26 33 16 36Q14 44 0 44Q-14 44 -16 36Q-26 33 -24 22Z";
  return tube(p, "M0 28V53", p.trim, 9) + shell(d, p.side, p.shell) +
    panel("M-19 21Q-28 7 -11 6C-9 -5 9 -5 11 6Q28 7 19 21Q23 29 12 31Q0 44 -12 31Q-23 29 -19 21Z", p.trim) +
    line("M-14 22Q-6 14 -10 6M14 22Q6 14 10 6M-12 31Q0 25 12 31", p.side, 1.2) +
    pair(s => dot(9*s, 17, 2.4, p.paper)) + dot(0, 29, 2.4, p.accent) +
    line("M-5 4Q-2 1 3 2M-18 14L-16 11", p.paper, 2.3);
}

function noir(p) {
  const d = "M-24 12Q-24 3 -15 3H15Q24 3 24 12L20 40Q18 48 9 48H-9Q-18 48 -20 40Z";
  return `<defs><pattern id="weave" width="3" height="3" patternUnits="userSpaceOnUse">
    <rect width="3" height="3" fill="${p.ink}" stroke="none"/>
    ${line("M0 0H3M0 0V3", p.side, 1.1)}</pattern></defs>` +
    tube(p, "M0 -5V7", p.dark, 5) + tube(p, "M-11 -8H11", p.dark, 10) +
    line("M-11 -10H9", p.side, 1.2) + shell(d, p.side, p.dark) +
    panel("M-20 14Q-20 7 -13 7H13Q20 7 20 14L16 37Q15 43 9 43H-9Q-15 43 -16 37Z", "url(#weave)") +
    panel("M-21 21L-15 23L0 36L15 23L21 21L18 32L5 43V53H-5V43L-18 32Z", p.shell) +
    tube(p, "M0 42V52", p.dark, 5) + dot(0, 39, 3.3, p.pop) +
    line("M-6 12H6", p.pop, 2.6);
}

export function chair(p) {
  const { shell, trim, side, dark, accent, paper, pop } = p;
  const [back, armType, cushionTop, cushionSide, piping] = [
    [studio, "pad", trim, side, paper],
    [arcade, "sport", shell, dark, pop],
    [matcha, "loop", shell, side, paper],
    [jelly, "pad", trim, side, paper],
    [lunar, "bolster", trim, dark, accent],
    [sunset, "loop", accent, side, pop],
    [hifi, "pad", accent, dark, pop],
    [rally, "sport", dark, side, pop],
    [candy, "bolster", shell, side, paper],
    [noir, "pad", dark, side, trim],
  ][p.id-1];
  return lift(p) + arm(p, -1, armType) + cushion(p, cushionTop, cushionSide, piping) +
    arm(p, 1, armType) + `<g transform="matrix(1 .57735 .1 1 -29 -76)">${back(p)}</g>`;
}
