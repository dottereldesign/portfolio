// Lighting is drawn in the lamp's coordinate system. The socket is at
// (12,-67), and the desk surface recedes at 30 degrees under the keyboard.
function gradient(name, stops, type = "radialGradient", axis = "") {
  const colours = stops.map(([at, colour, opacity]) =>
    `<stop offset="${at}" stop-color="${colour}" stop-opacity="${opacity}"/>`).join("");
  return `<${type} id="jw-${name}" ${axis}>${colours}</${type}>`;
}

const beam = (name, middle, end) => gradient(name, [
  [0, "#fffde4", 0.94], [0.24, middle, 0.68], [0.68, end, 0.28], [1, end, 0],
], "linearGradient", 'gradientUnits="userSpaceOnUse" x1="0" x2="136"');

const definitions = `<defs>
  ${beam("silk", "#fff4bc", "#ffd259")}
  ${beam("sun", "#ffcf53", "#ff8528")}
  ${gradient("warm", [[0,"#fff8c2",0.95],[0.28,"#ffe185",0.74],[0.65,"#ffc64b",0.28],[1,"#ffbb45",0]])}
  ${gradient("amber", [[0,"#ffda63",0.97],[0.4,"#ffb52e",0.76],[1,"#ff7432",0]])}
  ${gradient("hot", [[0,"#fffff3",1],[0.26,"#fffbd0",0.94],[0.61,"#ffdb58",0.4],[1,"#ffaa24",0]])}
  ${gradient("shade", [[0,"#493979",0],[0.5,"#3b3270",0.32],[0.73,"#252354",0.22],[1,"#252354",0]])}
  <clipPath id="jw-desk-top">
    <path d="M-85 10L64 -76V-31L184 39L257 35V99L174 159L100 117L153 85V61L65 10L-11 53Z"/>
  </clipPath>
  <clipPath id="jw-lamp-spill">
    <path d="M-85 -145H65V-32L189 40V80L65 10L-11 53L-85 10Z"/>
  </clipPath>
</defs>`;

const halo = (cx, cy, rx, ry, colour, opacity) =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#jw-${colour})" opacity="${opacity}"/>`;
const pool = (x, y, rx, ry, colour, opacity) =>
  `<g clip-path="url(#jw-desk-top)"><g transform="translate(${x} ${y}) rotate(30)">${halo(0,0,rx,ry,colour,opacity)}</g></g>`;

// Local X follows the optical axis, with the lip of the reflector at X=0.
function light(id, colour, spill, rays) {
  return `<g id="lamp-${id}" class="lit" stroke="none" clip-path="url(#jw-lamp-spill)">
  ${spill}
  <g transform="translate(12 -67) rotate(42.5)">
    ${rays}
    <ellipse rx="5.1" ry="16.8" fill="${colour}"/>
    <ellipse cx="1.3" rx="3.6" ry="12.5" fill="#fffef2"/>
  </g>
</g>`;
}

// Nested, tapering layers soften the penumbra without raster blurs.
function fan(colour, start, end, strength) {
  return [0.65, 0.82, 1, 1.22, 1.5].map((spread, i) => {
    const radius = Math.round(end * spread);
    const lip = start - (4 - i) * 1.2;
    return `<path d="M0 -${lip}L136 -${radius}V${radius}L0 ${lip}Z" fill="url(#jw-${colour})" opacity="${strength[i]}"/>`;
  }).join("\n    ");
}

const softbox = light(1, "#fff3a3",
  pool(100, 17, 91, 36, "warm", 0.58),
  fan("silk", 16, 42, [0.17, 0.15, 0.11, 0.08, 0.05]) +
  halo(30, 0, 53, 27, "warm", 0.48) + halo(4, 0, 24, 24, "hot", 0.68));

const focus = light(2, "#fff6bc",
  pool(95, 10, 59, 24, "warm", 0.86) + pool(95, 10, 38, 13, "warm", 0.47),
  fan("silk", 12, 22, [0.43, 0.17, 0.09, 0.05, 0.02]) +
  halo(22, 0, 28, 14, "hot", 0.8));

const honey = light(3, "#ffcc56",
  pool(87, 10, 122, 48, "amber", 0.64),
  halo(48, 0, 88, 46, "amber", 0.54) +
  halo(14, 0, 45, 36, "amber", 0.65) + halo(8, 0, 38, 26, "hot", 0.92));

const prism = light(4, "#fff480",
  pool(104, 16, 90, 31, "warm", 0.57),
  `<path fill="url(#jw-sun)" d="M0 -16L136 -48V-17L0 -7Z"/>
    <path fill="url(#jw-silk)" d="M0 -5L136 -10V19L0 5Z"/>
    <path fill="url(#jw-sun)" d="M0 8L136 26V46L0 16Z"/>
    <path fill="#fffdee" d="M42 -24l1 5 5 1 -5 1 -1 5 -1 -5 -5 -1 5 -1Z M73 10l1 4 4 1 -4 1 -1 4 -1 -4 -4 -1 4 -1Z"/>` +
  halo(5, 0, 25, 21, "hot", 0.6));

const dusk = light(5, "#ffc451",
  `<g clip-path="url(#jw-desk-top)">${halo(31, -8, 157, 100, "shade", 0.9)}</g>` +
  pool(83, 11, 90, 33, "amber", 0.87) + pool(65, 4, 48, 19, "warm", 0.73),
  fan("sun", 15, 32, [0.25, 0.2, 0.13, 0.09, 0.04]) +
  halo(10, 0, 26, 23, "hot", 0.83));

// The external image selects a treatment by fragment. In the inline assembly
// the page owns theme and selection, and strips the standalone stylesheet.
export const lights = `<style>
  .lit { display: none }
  @media (prefers-color-scheme: dark) {
    #lamp-1, .lit:target { display: inline }
    .lit:target ~ #lamp-1 { display: none }
  }
</style>
${definitions}
${focus}
${honey}
${prism}
${dusk}
${softbox}`;
