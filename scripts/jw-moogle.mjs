// The crocheted desk mascot. Each pose has its own point of contact with
// the desktop. The head, felt wings, feet and bobble are shared SVG pieces.
const wool = "#fffef9";
const shade = "#e2e1de";
const ink = "#29252e";
const use = (name, transform = "") =>
  `<use href="#plush-${name}"${transform ? ` transform="${transform}"` : ""}/>`;

const pieces = `
  <g id="plush-pom">
    <circle r="7.4" fill="#ff8348"/>
    <path d="M-6.75 1.2A6.85 6.85 0 0 0 6 -3.3Q5 2 -1 3Q-5 3 -6.75 1.2" fill="#de591f" stroke="none"/>
    <path d="M-4.2 -2.3q1.2 -2.6 4 -2.5" fill="none" stroke="#ffbd63" stroke-width="1.55"/>
  </g>
  <g id="plush-ear">
    <path d="M-5 4C-8 -3 -5 -8 -1 -8C4 -8 7 -2 5 3Z" fill="${wool}"/>
    <path d="M-2 1Q-5 -5 -1 -5Q2 -5 3 0Z" fill="#ffafbf" stroke="none"/>
  </g>
  <g id="plush-head">
    ${use("ear","translate(-15 -10) rotate(-32)")}
    ${use("ear","translate(14 -10) rotate(27)")}
    <path d="M-20 0C-20 -10 -12 -16 0 -16C12 -16 20 -9 20 2
      Q21 17 1 17C-14 17 -21 12 -20 0Z" fill="${wool}"/>
    <path d="M-17 -7C-20 8 -9 14 5 14Q13 14 17.5 10
      Q14 16.7 1 16.5C-15 16.5 -21 10 -19 -2Q-18.5 -5 -17 -7Z" fill="${shade}" stroke="none"/>
    <path d="M-13 9l1.5 1.6 1.7 -.6m1.2 1 1.7 1.2 1.7 -.9m-6 -19 1.5 .7 1.2 -1.3"
      stroke="#c5c5c3" stroke-width=".78" fill="none"/>
  </g>
  <g id="plush-nose">
    <ellipse rx="7" ry="5.65" fill="#ed2858"/>
    <path d="M-5.95 1.2Q-.3 4.5 5.95 -.8C5.6 5.6 -3.8 6.7 -5.95 1.2Z" fill="#bd184a" stroke="none"/>
    <path d="M-3.7 -2Q-2 -3.6 0 -3.4" fill="none" stroke="#ff8796" stroke-width="1.2"/>
  </g>
  <g id="plush-wing">
    <path d="M0 0C-2 -7 -10 -13 -15 -11L-12 -7Q-12 -3 -15 -1Q-9 -3 -7 2Q-3 0 0 3Z" fill="#7741a2"/>
    <path d="M-12 -8Q-6 -7 -2 0L-8 -3Z" fill="#542577" stroke="none"/>
  </g>
  <g id="plush-body">
    <path d="M-9 -6Q-9 -13 0 -13Q9 -13 10 -4C13 7 8 11 0 11Q-14 11 -9 -6Z" fill="${wool}"/>
    <path d="M-8 -7Q-9 9 7 8Q5 11 -3 10C-12 9 -10 -1 -8 -7" fill="${shade}" stroke="none"/>
  </g>
  <g id="plush-paw">
    <path d="M-3 1C-4 -5 4 -6 3.6 1L4 8C4 15 -4.6 14 -4 8Z" fill="${wool}"/>
    <path d="M-2.7 2Q-2 10 2.4 10C-.6 14 -4.7 10 -2.7 2Z" stroke="none" fill="${shade}"/>
  </g>
  <g id="plush-foot">
    <path d="M-5 -3C-5 -10 4 -10 5 -4Q7 5 0 6Q-6 6 -5 -3Z" fill="${wool}"/>
    <path d="M-4 1Q-2 4.5 4 2Q0 9 -4 1" fill="${shade}" stroke="none"/>
  </g>`;

// The lighter strand keeps the dark yarn visible against the black disc.
function thread(d) {
  return `<path d="${d}" fill="none" stroke-width="2.2"/>
    <path d="${d}" transform="translate(-.55 0)" stroke="#8e8f90" stroke-width=".68" fill="none"/>`;
}

// Move the stitched features together for the slightly turned poses.
function face(transform, { turn = 0, asleep = false, pom = [6, -33] } = {}) {
  const eyes = asleep ? "M-14 -1Q-11 2 -7 0M7 0Q10 2 13 -1"
    : "M-14 0Q-11 -4 -7 .6M7 .6Q10 -4 13.5 0";
  const antenna = pom ? thread(`M0 -14Q-2 -28 ${pom.join(" ")}`)
    + use("pom", `translate(${pom.join(" ")})`) : "";
  return `<g transform="${transform}">
    ${antenna}
    ${use("head")}
    <g transform="translate(${turn} 1) rotate(${-turn * 1.2})">
      <path d="${eyes}" fill="none" stroke-width="1.9"/>
      ${use("nose", "translate(0 5)")}
    </g>
  </g>`;
}

const wings = use("wing", "translate(-6 -16) rotate(-5) scale(1.12 1)")
  + use("wing", "translate(6 -16) scale(-1.12 1) rotate(-5)");
const classic = wings
  + use("foot", "translate(6 -8) rotate(-12)")
  + use("foot", "translate(-5 -6) rotate(10)")
  + use("body", "translate(0 -17)")
  + use("paw", "translate(-9 -21) rotate(60)")
  + use("paw", "translate(10 -21) rotate(-50)")
  + face("translate(1 -40) rotate(-5)", { turn: 3.5, pom: [8, -33] });

const wave = wings
  + use("foot", "translate(-5 -6) rotate(12)")
  + use("body", "translate(0 -17) rotate(-14)")
  + use("foot", "translate(9 -11) rotate(-55)")
  + use("paw", "translate(-10 -19) rotate(35)")
  + use("paw", "translate(13 -22) rotate(-124) scale(1.08 1.35)")
  + face("translate(-4 -40) rotate(-16)", { turn: 1, pom: [-8, -32] })
  + `<path d="M26 -37l2 -4m2 8 4 -2" stroke-width="1.45" fill="none"/>`;

// The two feet follow the slope of the near edge of the J.
const perch = wings
  + use("body", "translate(1 -9)")
  + use("foot", "translate(-9 -1) rotate(18)")
  + use("foot", "translate(1 4.8) rotate(12)")
  + use("paw", "translate(-9 -14) rotate(45)")
  + use("paw", "translate(10 -14) rotate(-25)")
  + face("translate(1 -31) rotate(9)", { turn: -4, pom: [17, -30] });

const snooze = thread("M16 -34Q-5 -56 -39 -6")
  + use("foot", "translate(-26 -8) rotate(75)")
  + use("body", "translate(-12 -15) rotate(74) scale(1 1.38)")
  + use("wing", "translate(-6 -20) rotate(9) scale(1.13)")
  + use("paw", "translate(-4 -5) rotate(78)")
  + face("translate(12 -20) rotate(18)", { turn: 2, asleep: true, pom: null })
  + use("pom", "translate(-39 -6)")
  + use("paw", "translate(19 -4) rotate(-83)");

const hug = wings
  + use("body", "translate(0 -13)")
  + use("foot", "translate(-9 -6) rotate(29)")
  + use("foot", "translate(10 -6) rotate(-27)")
  + thread("M-1 -48C-4 -73 42 -46 22 -22Q18 -16 6 -15")
  + face("translate(0 -36) rotate(5)", { turn: 1, pom: null })
  + use("pom", "translate(2 -14) scale(1.28)")
  + use("paw", "translate(-12 -20) rotate(-44)")
  + use("paw", "translate(13 -20) rotate(34)");

export function moogle(at) {
  // u and v are positions on the J in the same plane as the keyboard.
  const poses = [
    [classic, 39, 48, .62], [wave, 43, 52, .64], [perch, 2.6, 55, .66],
    [snooze, 41, 45, .66], [hug, 37, 48, .69],
  ];
  const views = poses.map(([drawing, u, v, scale], i) =>
    `<g id="moogle-${i + 1}" transform="${at(u, v)} scale(${scale})">${drawing}</g>`);
  return `<defs>${pieces}
    ${views.join("\n    ")}
  </defs>
  <g data-part="moogle" fill="${wool}" stroke="${ink}" stroke-width="1.05" stroke-linejoin="round">
    <use href="#moogle-1"/>
  </g>`;
}
