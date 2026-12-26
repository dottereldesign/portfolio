// The live display is registered to the same curved glass in every case.
// Keep decorative pieces outside it so the browser and GitHub link still line up.
import { monitorScreen } from "./jw-monitor.mjs";

const path = (d, fill, stroke = null, w = 1.15) =>
  `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}"` : ""} stroke-width="${w}"/>`;
const line = (d, colour, w = 1) => path(d, "none", colour, w);
const dot = (x, y, r, fill, w = .9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke-width="${w}"/>`;
const repeat = (n, make) => Array.from({length: n}, (_, i) => make(i)).join("");
const vents = (x, y, count, colour) => repeat(count, i => line(`M${x} ${y + 3 * i}h5`, colour, 1.25));

// Each foot is drawn in the horizontal plane. A raised edge gives the
// mount real thickness even in the narrow gap between bezel and keyboard.
function stand(p) {
  const { shell, side, dark, trim, paper, accent, pop } = p;
  const feet = [
    "M-24 -2Q-23 -13 0 -13T24 -2Q24 10 0 10T-24 -2Z",
    "M-27 -8L-10 -10L14 -2L26 7L21 12L0 3L-23 -2Z",
    "M-28 -8L-18 -14L27 7L17 14Z",
    "M-27 -5C-27 -13 -8 -16 6 -10C22 -7 28 2 23 9C14 17 2 9 -9 8Q-27 5 -27 -5Z",
    "M-24 0L-15 -10H12L24 0L15 10H-15Z",
    "M-25 0C-25 -15 25 -15 25 0C25 15 -25 15 -25 0Z",
    "M-26 -5L-14 -13L28 7L15 14Z",
    "M-28 -9L-13 -10L5 -5L29 10L14 11L0 4L-17 -1Z",
    "M-23 -4Q-21 -17 -3 -11Q17 -14 22 -3Q33 9 12 10Q1 16 -13 7Q-31 7 -23 -4Z",
    "M-25 -5L-14 -13L26 6L13 14Z",
  ];
  const shape = feet[p.id - 1];
  return `<g transform="translate(231 303)">
    <g transform="scale(.91 .82)">
      ${path(shape, dark)}
      <g transform="translate(0 -1.5)">${path(shape, dark, dark)}</g>
      <g transform="translate(0 -3)">
        ${path(shape, [2,4,8].includes(p.id) ? trim : side)}
        ${dot(12, 4, 1.7, p.id === 1 ? accent : pop)}
      </g>
    </g>
    <g transform="translate(0 -3)">
      ${path("M-8 -1V-31H7V0L-1 4Z", shell)}
      ${path("M-1 4V-26H7V0Z", dark)}
      ${line("M-6 -3V-19", paper, 1.6)}
      ${line("M-8 -6L-1 -2L6 -5", trim, 2.4)}
    </g>
  </g>`;
}

function housing(p) {
  const { ink, paper, shell, side, trim, accent, pop, dark } = p;
  const cases = [
    // Extra width on each side, top, chin, corner radius, cabinet depth.
    [5, 5, 8, 6, 6], [7, 7, 6, 3, 9], [4, 4, 7, 5, 5],
    [8, 8, 8, 11, 11], [8, 6, 7, 7, 7], [6, 8, 10, 9, 11],
    [12, 5, 6, 5, 9], [6, 4, 6, 2, 5], [7, 8, 8, 10, 8], [3, 3, 5, 3, 4],
  ];
  const [w, t, b, r, depth] = cases[p.id - 1];
  const edge = 120 + w, span = edge - r;
  const top = `M${-w} ${r-t}Q${-w} ${-t} ${r-w} ${-t}Q60 ${-20-t} ${span} ${-t}Q${edge} ${-t} ${edge} ${r-t}`;
  const right = `V${54+b-r}Q${edge} ${54+b} ${span} ${54+b}`;
  const front = top + right + `Q60 ${34+b} ${r-w} ${54+b}Q${-w} ${54+b} ${-w} ${54+b-r}Z`;
  const dy = +(depth * 1.1547).toFixed(2);
  const end = edge + depth;
  const roof = top + `l${depth} -${dy}q0 ${-r} ${-r} ${-r}Q${60+depth} ${-20-t-dy} ${r-w+depth} ${-t-dy}q${-r} 0 ${-r} ${r}Z`;
  const wall = `M${edge} ${r-t}` + right + `l${depth} -${dy}q${r} 0 ${r} ${-r}V${r-t-dy}q0 ${-r} ${-r} ${-r}Z`;
  const shellColour = p.id === 7 ? dark : shell;
  const cap = [1,3,5,9].includes(p.id) ? paper : shell;
  return path(roof, cap) + path(wall, side) + path(front, shellColour)
    + line(`M3 ${1.8-t}Q56 ${-17-t} 114 ${1.5-t}`, paper, 1.2)
    + line(`M${end-1.5} ${8-dy}v25`, p.id === 10 ? trim : dark, 1.2)
    + path("M-.5 3Q-.5 -.5 3 -.8Q60 -19 117 -.8Q120.5 -.2 120.5 3V51Q120.5 55 116.5 54Q60 36 3 54Q-.5 55 -.5 51Z", ink, ink)
    + detailing(p);
}

function detailing(p) {
  const { ink, paper, shell, side, trim, accent, pop, dark } = p;
  switch (p.id) {
    case 1: // Porcelain body, enamel chin, vent slots and a recessed round switch.
      return path("M-4 52Q59 33 124 52V56Q124 61 119 61Q60 42 0 61Q-4 61 -4 56Z", trim)
        + dot(60, 46.7, 3.3, paper) + dot(60, 46.7, 1.9, accent, .6)
        + line("M8 54L21 51", paper, 1.35)
        + [accent,pop,paper].map((c,i)=>dot(105+6*i,52+1.5*i,1.65,c)).join("")
        + repeat(5,i=>line(`M127 ${36 + i*3}l2 -2.4`,ink,1.1))
        + path("M46 -13L51 -17L73 -17L68 -13Z", accent);
    case 2: // Chunky game marquee and a pair of three-button clusters.
      return path("M-7 8L-7 -6L15 -11L23 -19Q60 -26 97 -19L104 -11L127 -6V8L120 1Q60 -19 0 1Z", dark)
        + line("M-3 -3L20 -8L27 -15Q60 -20 94 -15L100 -8L123 -3", trim, 2.6)
        + path("M60 -22l2 4 5 1 -4 3 1 4 -4 -2 -4 2 1 -4 -4 -3 5 -1Z", accent)
        + line("M-4 14V43M124 14V43",pop,2.5)
        + repeat(3,i=>dot(106+i*6,51.5+i*1.5,2.15,[pop,accent,trim][i]))
        + repeat(4,i=>line(`M${6+i*4} ${53-i}l-2 3`,ink,1.8));
    case 3: // Bent plywood chin and an inset brass dial.
      return path("M-3 53Q60 33 123 53V57Q123 61 119 60Q60 41 1 60Q-3 61 -3 57Z",trim)
        + line("M2 57Q34 47 73 48M11 56L30 51M98 51L113 55",dark,.8)
        + dot(112,54,3.2,pop) + line("M112 54l1 -2",ink,1.2)
        + path("M-3 -1L-3 16Q-9 14 -9 6Q-9 -1 -3 -1Z",dark)
        + line("M39 -12Q60 -14 80 -12",paper,2.2);
    case 4: // Clear jelly handles and a translucent blue capsule bezel.
      return path("M22 -11Q24 -32 58 -32T99 -11L91 -12Q85 -25 58 -25T31 -12Z",trim)
        + line("M33 -23Q41 -31 66 -29",paper,2.3)
        + line("M-4 4V40M124 10V45",trim,5.6)
        + line("M-5 5V25M123 13V31",paper,1.5)
        + path("M40 47Q60 43 80 47Q84 50 78 50H42Q36 50 40 47Z",dark)
        + dot(60,47.8,3.1,accent) + dot(59,46.8,.95,paper,0)
        + dot(108,53,2,trim) + dot(115,55,2,pop);
    case 5: // Protective corner guards and a camera module.
      return [-1,1].map(sign=>`<g transform="translate(60 0) scale(${sign} 1) translate(-60 0)">
        ${path("M-8 12V0Q-8 -6 -2 -6L10 -9V-3L0 1V12Z",trim)}
        ${path("M-8 39H0V52L11 50V58L0 61Q-8 62 -8 54Z",dark)}
        ${dot(-4,5,1.6,paper)}${line("M-4 44V52",accent,3)}
      </g>`).join("")
        + path("M47 -11V-16Q47 -20 51 -20H69Q73 -20 73 -16V-11Z",paper)
        + dot(60,-15.5,3.8,dark) + dot(60,-15.5,1.6,pop)
        + line("M49 47H71",accent,2.7);
    case 6: // Tinted TV hood with speaker grille and a sunrise medallion.
      return path("M-6 5Q-6 -6 -1 -8Q60 -27 121 -8Q126 -6 126 5L119 -1Q60 -19 1 -1Z",trim)
        + line("M6 -6Q50 -20 100 -11",accent,2.2)
        + repeat(15,i=>line(`M${9+i*2.4} ${54-i*.47}v3`,dark,1.15))
        + path("M49 51Q60 33 71 51Z",trim) + dot(60,48,3,accent)
        + dot(99,53,3.3,paper) + dot(110,55.5,3.3,pop)
        + line("M99 53l-1 -2M110 55.5v-2",dark,1.4);
    case 7: // Integrated stereo speakers, reed switches and status meter.
      return [-6,126].map(x=>dot(x,12,4,shell)+dot(x,12,2,accent)+vents(x-2.5,21,6,side)
          + dot(x,46,4.7,ink)+dot(x,46,3.3,trim)+dot(x,46,1.5,pop)).join("")
        + line("M3 56Q60 38 117 56",shell,2)
        + repeat(7,i=>line(`M${51+i*3} 48v-2`,i<4?trim:pop,1.8));
    case 8: // Swept upper wing and high-visibility speed stripes.
      return path("M-6 8L-13 -7L18 -12L26 -7L0 1Z",dark)
        + path("M126 7L132 -7L103 -12L95 -7L120 1Z",dark)
        + line("M-9 -4L14 -9M105 -9L129 -4",trim,2.8)
        + path("M-6 36L0 43V51L-6 44ZM126 36L120 43V51L126 44Z",accent)
        + repeat(3,i=>line(`M${34+i*6} ${50-i*.36}l4 -5`,trim,3))
        + dot(116,55,1.65,pop);
    case 9: // Two-tone moulded shell with a heart power key.
      return line("M-3 10V42M123 10V42",paper,4.2)
        + path("M60 52C54 47 52 45 55 43Q58 41 60 44Q62 41 65 43C68 45 66 47 60 52Z",accent)
        + dot(106,52,2.7,trim) + dot(114,54,2.7,pop)
        + path("M39 -13Q45 -23 51 -16Q58 -28 67 -17Q74 -21 80 -13Z",paper);
    case 10: // Bead-blasted edges and a removable contrast clip.
      return line("M3 56Q60 38 117 56",dark,2.2)
        + path("M86 46L106 50L101 55L81 51Z",trim)
        + repeat(5,i=>line(`M${10+i*4} ${53-i*.95}l2 2`,paper,1.1))
        + line("M-1 10V31M121 29V42",trim,1.4)
        + dot(115,54.6,1.6,pop);
  }
}

export function display(p) {
  return `${stand(p)}
    <g transform="matrix(1 .57735 0 1 154 199.55)">
      ${housing(p)}
      <clipPath id="jw-ultrawide"><path d="M0 10Q50 -10 100 10V60Q50 40 0 60Z"/></clipPath>
      <g transform="translate(2 -8.2) scale(1.16 .9712)" clip-path="url(#jw-ultrawide)">
        <g data-part="screen">${monitorScreen}</g>
      </g>
      ${line("M3 2L3 49",p.paper,.55)}
    </g>`;
}
