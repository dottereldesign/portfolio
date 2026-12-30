// Regenerate the homepage desk and login wallpaper with npm run build:desk.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { projectMark } from "./jw-mark.mjs";
import { renderSound } from "./jw-wallpapers.mjs";
import { display } from "./jw-displays.mjs";
import { peripherals } from "./jw-peripherals.mjs";
import { tower } from "./jw-towers.mjs";
import { chair } from "./jw-chairs.mjs";
import { moogle } from "./jw-moogle.mjs";

const assets = new URL("../../assets/", import.meta.url);
const source = await readFile(new URL("jamie-wilson-mark.svg", assets), "utf8");
// Both the static image and the animated workstation use the Ivory finish.
const ivory = {
  ink: "#2c2f2f", paper: "#fffef9", shell: "#e2e1de", side: "#c5c5c3",
  trim: "#aaa9aa", accent: "#727677", dark: "#424548", yellow: "#fabc1c",
};
const upholstery = {
  ...ivory, shell: ivory.paper, side: ivory.shell, dark: "#8e8f90", ink: "#595d60",
};
const out = new URL("jw-desks/", assets);
await mkdir(out, { recursive: true });
const { floor, viewBox, plate } = await projectMark(source, {
  top: ivory.paper, left: ivory.shell, right: ivory.trim,
});
const round = n => +n.toFixed(2);

// In the J plane, u goes away from the chair and v to its right.
const project = (u, v, z = 0) => `${round(u + v)} ${round(floor + (v - u) / Math.sqrt(3) - z)}`;
const surface = (u,v) => `matrix(1 .57735 -1 .57735 ${project(u,v)})`;
const at = (u,v,z) => `translate(${project(u,v,z)})`;

function artwork(p, wallpaper) {
  const { keyboard, pad, mouse } = peripherals(p);
  return `<g id="equipment" stroke="${p.ink}" stroke-width="1.15" stroke-linecap="round" fill="none">
    <g data-part="studio">
      <g data-part="monitor">${display(p, project, wallpaper)}</g>
      <g data-part="keys">
        <g data-part="keyboard" transform="${surface(104,77)}">${keyboard}</g>
        <g data-part="pad" transform="${surface(105,134)}">${pad}</g>
        <g data-part="mouse" transform="${at(92,145.5)}">${mouse}</g>
      </g>
      <g data-part="tower"><g transform="${at(42,221)}">${tower(p)}</g></g>
    </g>
    ${moogle(at)}
    <g data-part="chair"><g transform="${at(33,113,-62.05)}">${chair(upholstery)}</g></g>
  </g>`;
}

const wallpaper = "sound.webp";
const illustration = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" stroke="#191a17" stroke-width="1.6" stroke-linejoin="round">
  <title>JW · Form · Sound</title>
  <style>@media (max-width: 240px) { svg { stroke-width: 3; } }</style>
  <defs>
  <g id="plate">
${plate}
  </g>
  </defs>
  <g data-part="lower"><use href="#plate" y="${floor}"/></g>
${artwork(ivory, wallpaper)}
</svg>
`.replace(/[ \t]+$/gm, "");
if (illustration.match(/<polygon fill="#fffef9"/g)?.length !== 3) throw new Error("Expected three JW top faces");
const ids = Array.from(illustration.matchAll(/ id="([^"]+)"/g), match => match[1]);
if (new Set(ids).size !== ids.length) throw new Error("Duplicate SVG id in workstation");
await writeFile(new URL(wallpaper, out), await renderSound());
await writeFile(new URL("03-pc.svg", out), illustration);
