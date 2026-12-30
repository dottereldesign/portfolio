// Rebuild all browser and home-screen icons from the header with node _local/generators/build-favicons.mjs.
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "playwright";

const icons = new URL("../../assets/favicons/", import.meta.url);
const mark = await readFile(new URL("../jamie-wilson-mark.svg", icons), "utf8");
const light = "#fffef9";
const dark = "#191a17";

function icon(touch = false) {
  const inset = touch ? 30 : 16;
  const logo = mark.trim()
    .replace(/width="[^"]+" height="[^"]+"/, `x="${inset}" width="${256 - 2 * inset}" height="256"`)
    .replace(` color="${dark}"`, "");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" color="${dark}" fill="${light}">
<style>@media (prefers-color-scheme: dark) { :root { color: ${light}; fill: ${dark}; } }</style>
<rect width="256" height="256" rx="${touch ? 0 : 54}"/>
${logo}
</svg>\n`;
}

// An ICO directory points to a separate native-resolution PNG for each tab size.
function ico(images) {
  const directory = Buffer.alloc(6 + images.length * 16);
  directory.writeUInt16LE(1, 2);
  directory.writeUInt16LE(images.length, 4);
  let offset = directory.length;
  images.forEach(({ size, png }, i) => {
    const entry = 6 + i * 16;
    directory[entry] = directory[entry + 1] = size;
    directory.writeUInt16LE(1, entry + 4);
    directory.writeUInt16LE(32, entry + 6);
    directory.writeUInt32LE(png.length, entry + 8);
    directory.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([directory, ...images.map(image => image.png)]);
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const svg = icon();
  await writeFile(new URL("jw.svg", icons), svg);

  async function render(size, scheme, source = svg) {
    await page.emulateMedia({ colorScheme: scheme });
    const url = "data:image/svg+xml;base64," + Buffer.from(source).toString("base64");
    await page.setContent(`<img width="${size}" height="${size}" src="${url}">`);
    return page.locator("img").screenshot({ omitBackground: true });
  }

  for (const scheme of ["light", "dark"]) {
    await writeFile(new URL(`favicon-${scheme}.png`, icons), await render(256, scheme));
  }
  await writeFile(new URL("apple-touch-icon.png", icons), await render(180, "light", icon(true)));
  const images = [];
  for (const size of [16, 32, 48, 64]) images.push({ size, png: await render(size, "light") });
  await writeFile(new URL("../../favicon.ico", icons), ico(images));
} finally {
  await browser.close();
}
