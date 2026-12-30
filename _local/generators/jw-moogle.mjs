// Jamie’s crocheted Moogle, perched on the near edge of the J.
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
  </g>
  <radialGradient id="pom-halo">
    <stop stop-color="#ffb32e"/>
    <stop offset=".27" stop-color="#ff9826" stop-opacity=".82"/>
    <stop offset=".5" stop-color="#ff9522" stop-opacity=".34"/>
    <stop offset=".78" stop-color="#ff8324" stop-opacity=".09"/>
    <stop offset="1" stop-color="#ff8324" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="pom-light" cx=".41" cy=".38" r=".62">
    <stop stop-color="#fffef9"/>
    <stop offset=".4" stop-color="#fff5a5"/>
    <stop offset=".8" stop-color="#ffbf27"/>
    <stop offset="1" stop-color="#ff8521"/>
  </radialGradient>`;

const head = "translate(1 -31) rotate(9)";
const pom = "translate(17 -30)";
const wings = use("wing", "translate(-6 -16) rotate(-5) scale(1.12 1)")
  + use("wing", "translate(6 -16) scale(-1.12 1) rotate(-5)");

// The two feet follow the slope of the near edge of the J.
const perch = wings
  + use("body", "translate(1 -9)")
  + use("foot", "translate(-9 -1) rotate(18)")
  + use("foot", "translate(1 4.8) rotate(12)")
  + use("paw", "translate(-9 -14) rotate(45)")
  + use("paw", "translate(10 -14) rotate(-25)")
  + `<g transform="${head}">
    <path d="M0 -14Q-2 -28 17 -30" fill="none" stroke-width="2.2"/>
    <path d="M0 -14Q-2 -28 17 -30" transform="translate(-.55 0)" stroke="#8e8f90" stroke-width=".68" fill="none"/>
    ${use("pom", pom)}
    ${use("head")}
    <g transform="translate(-4 1) rotate(4.8)">
      <path d="M-14 0Q-11 -4 -7 .6M7 .6Q10 -4 13.5 0" fill="none" stroke-width="1.9"/>
      ${use("nose", "translate(0 5)")}
    </g>
  </g>`;

export function moogle(at) {
  const position = `${at(2.6, 55)} scale(.66)`;
  // Measure just the toy for its button. The light extends past its silhouette.
  return `<defs>${pieces}</defs>
  <g data-part="moogle" fill="${wool}" stroke="${ink}" stroke-width="1.05" stroke-linejoin="round">
    <g data-part="plush"><g transform="${position}">${perch}</g></g>
    <g transform="${position} ${head} ${pom}" stroke="none">
      <circle data-hint="moogle" r="36" fill="url(#pom-halo)" opacity="0"/>
      <g data-part="glow" opacity="0">
        <circle r="29" fill="url(#pom-halo)"/>
        <circle r="7.7" fill="url(#pom-light)" stroke="#ff9927" stroke-width=".8"/>
      </g>
    </g>
  </g>`;
}
