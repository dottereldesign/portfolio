// Regenerate the Form workstation and ten login screens with
// node scripts/build-jw-desks.mjs. The first is the no-JS fallback.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { renderWallpapers } from "./jw-wallpapers.mjs";
import { monitorScreen } from "./jw-monitor.mjs";
import { display } from "./jw-displays.mjs";
import { peripherals } from "./jw-peripherals.mjs";
import { tower } from "./jw-towers.mjs";
import { chair } from "./jw-chairs.mjs";

const assets = new URL("../assets/", import.meta.url);
const source = await readFile(new URL("jw-isometric.svg", assets), "utf8");
// Only use the filled shapes. The header logo also has a stroke-only guide.
const mark = (await readFile(new URL("jamie-wilson-mark.svg", assets), "utf8"))
  .match(/<path [^>]*fill="[^"]+"[^>]*\/>/g).join("").replaceAll(/ stroke="[^"]+"/g, "");
const form = {
  ink: "#292b2b", paper: "#fffef9", shell: "#eeeee9", side: "#c0c1be",
  trim: "#a1a6a6", accent: "#676e70", pop: "#9fcbba", dark: "#43474a",
};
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

function artwork(p, screen) {
  const { keyboard, pad, mouse } = peripherals(p);
  return `<g id="equipment" stroke="${p.ink}" stroke-width="1.15" stroke-linecap="round" fill="none">
    <g data-part="studio">
      <g data-part="monitor">${display(p, screen)}</g>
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

// The close-up reuses the same artwork without the isometric projection.
// Keep it above the JW viewBox so it never covers the workstation.
const template = source
  .replace(/viewBox="[^"]+"/, `viewBox="${viewBox}"`)
  .replace(/<use href="#plate" y="[^"]+"\/>/, `<view id="detail" viewBox="0 0 100 50"/>
  <g id="flat-preview" stroke="none">
    <use href="#jw-backdrop"/><use href="#jw-shade"/>
    <use href="#jw-account"/><use href="#jw-system"/>
  </g>
  <g data-part="lower">$&</g>`);

for await (const design of renderWallpapers()) {
  const file = design.number === 1 ? "03-pc.svg" : `screen-${design.number}.svg`;
  const illustration = template.replace("<title>JW</title>", `<title>JW · Form · ${design.name}</title>`)
    .replace(roof, artwork(form, monitorScreen(design, mark))).replace(/[ \t]+$/gm, "");
  const ids = Array.from(illustration.matchAll(/ id="([^"]+)"/g), match => match[1]);
  if (new Set(ids).size !== ids.length) throw new Error(`Duplicate SVG id in ${file}`);
  await writeFile(new URL(file, out), illustration);
}
