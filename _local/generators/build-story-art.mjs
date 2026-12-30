// Regenerate the two About illustrations with the shared slide and drop entrance.
import { writeFile } from "node:fs/promises";
import { timetable } from "./timetable-art.mjs";
import { capstone } from "./capstone-art.mjs";

const folder = new URL("../../assets/story/", import.meta.url);
for (const [name, svg] of Object.entries({ timetable, capstone })) {
  if (/NaN|undefined|Infinity/.test(svg)) throw new Error("Invalid geometry in " + name);
  await writeFile(new URL(name + ".svg", folder), svg);
}
