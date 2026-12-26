import { arc, blade, fold, pixel } from "./jw-lamps-modern.mjs";
import { sculptural } from "./jw-lamps-sculptural.mjs";
import { studio } from "./jw-lamps-studio.mjs";

// Local origin is the foot of the lamp. The desk recedes at 30 degrees.
function gradient(name, stops, type = "radialGradient", axis = "") {
  const colours = stops.map(([at, colour, opacity]) =>
    `<stop offset="${at}" stop-color="${colour}" stop-opacity="${opacity}"/>`).join("");
  return `<${type} id="jw-${name}" ${axis}>${colours}</${type}>`;
}

const definitions = `<defs>
  ${gradient("down", [[0,"#fff9c6",.93],[.45,"#ffdf7f",.41],[1,"#ffcb55",0]], "linearGradient", 'x2="0" y2="1"')}
  ${gradient("l10-bloom", [[0,"#9ef9ff",.93],[.42,"#0dbdf6",.65],[1,"#1877f2",0]])}
  ${gradient("warm", [[0,"#fff8c2",0.95],[0.28,"#ffe185",0.74],[0.65,"#ffc64b",0.28],[1,"#ffbb45",0]])}
  ${gradient("amber", [[0,"#ffda63",0.97],[0.4,"#ffb52e",0.76],[1,"#ff7432",0]])}
  ${gradient("hot", [[0,"#fffff3",1],[0.26,"#fffbd0",0.94],[0.61,"#ffdb58",0.4],[1,"#ffaa24",0]])}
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
  `<g transform="translate(${x} ${y}) rotate(30)">${halo(0,0,rx,ry,colour,opacity)}</g>`;

// Reflected light follows the worktop. Keep each lamp's beam and diffuser
// with its geometry, so the switch and the light always share a position.
const designs = [
  [arc, pool(57, 0, 95, 37, "warm", .83)],
  [blade, pool(62, 0, 117, 33, "hot", .7)],
  [fold, pool(86, 5, 74, 20, "warm", .87)],
  [sculptural[0], pool(20, 0, 77, 37, "warm", .65)],
  [sculptural[1], halo(1, 0, 66, 33, "amber", .8)],
  [sculptural[2], pool(23, 1, 57, 35, "warm", .74)],
  [studio[0], pool(95, 10, 77, 31, "warm", .83)],
  [studio[1], pool(95, 10, 57, 21, "hot", .86)],
  [studio[2], halo(0, 0, 73, 38, "amber", .86)],
  [pixel, pool(-11, -5, 55, 26, "amber", .86) + pool(31, -6, 56, 30, "l10-bloom", .99)],
];

// In the external image a fragment selects a whole design, independently
// of the colour scheme. The default goes last so :target can hide it.
// Inline assembly discards this stylesheet and uses the page's theme.
export const lamps = `<style>
  .lamp-design, .lit { display: none }
  #lamp-1, .lamp-design:target { display: inline }
  .lamp-design:target ~ #lamp-1 { display: none }
  @media (prefers-color-scheme: dark) {
    .lit { display: inline }
    .unlit { display: none }
  }
</style>
${definitions}
${designs.map(([body, reflection], i) => `
<g class="lamp-design" id="lamp-${i + 1}" fill="none" stroke="#191a17">
  <g class="lit" stroke="none" clip-path="url(#jw-desk-top)">${reflection}</g>
${body.trimEnd().replace(/ +\n/g, "\n")}
</g>`).reverse().join("\n")}`;
