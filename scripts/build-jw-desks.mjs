// Regenerate the Form workstation and Sound login with node scripts/build-jw-desks.mjs.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { renderSound } from "./jw-wallpapers.mjs";
import { display } from "./jw-displays.mjs";
import { peripherals } from "./jw-peripherals.mjs";
import { tower } from "./jw-towers.mjs";
import { chair } from "./jw-chairs.mjs";

const assets = new URL("../assets/", import.meta.url);
const source = await readFile(new URL("jw-isometric.svg", assets), "utf8");
const form = {
  ink: "#292b2b", paper: "#fffef9", shell: "#eeeee9", side: "#c0c1be",
  trim: "#a1a6a6", accent: "#676e70", pop: "#9fcbba", dark: "#43474a",
};
// SVG presentation attributes keep the original colours when opened on their
// own. The inline version inherits finishes from the stage or a specific part.
const finishes = Object.fromEntries(Object.entries(form).map(([name, colour]) =>
  [name, `var(--jw-${name},${colour})`]));
const out = new URL("jw-desks/", assets);
await mkdir(out, { recursive: true });
const roof = '  <use href="#plate"/>';
if (!source.includes(roof)) throw new Error("Upper JW plate missing");

const floor = Number(source.match(/<use href="#plate" y="([^"]+)"/)[1]);
const [left, top, width, height] = source.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
const round = n => +n.toFixed(2);
const viewBox = [left, round(top + floor), width, round(height - floor)].join(" ");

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
    <g data-part="chair"><g transform="${at(33,113,-62.05)}">${chair(p)}</g></g>
  </g>`;
}

// Match the back-to-front drawing order in build-jw-mark. The face attributes
// travel with their polygons during Cascade and survive the handoff to <use>.
const faces = ["far", "middle", "desk"];
const illustration = source
  .replaceAll('fill="#fffef9"', () => `fill="var(--jw-${faces.shift()},var(--jw-top,#fffef9))"`)
  .replaceAll('stop-color="#d6d6d6"', 'stop-color="var(--jw-lit,#d6d6d6)"')
  .replaceAll('stop-color="#a8a8a8"', 'stop-color="var(--jw-shade,#a8a8a8)"')
  .replace(/viewBox="[^"]+"/, `viewBox="${viewBox}"`)
  .replace("<title>JW</title>", "<title>JW · Form · Sound</title>")
  .replace(/<use href="#plate" y="[^"]+"\/>/, '<g data-part="lower">$&</g>')
  .replace(roof, artwork(finishes, await renderSound()))
  .replace(/[ \t]+$/gm, "");
if (faces.length || illustration.includes("--jw-undefined")) throw new Error("Expected three JW top faces");
const ids = Array.from(illustration.matchAll(/ id="([^"]+)"/g), match => match[1]);
if (new Set(ids).size !== ids.length) throw new Error("Duplicate SVG id in workstation");
await writeFile(new URL("03-pc.svg", out), illustration);
