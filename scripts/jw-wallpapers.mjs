import { chromium } from "playwright";
import { drawAbstract } from "./jw-abstract.mjs";
import { drawLandscape } from "./jw-landscapes.mjs";
import { drawGlass } from "./jw-glass.mjs";

// The three drawing functions only run here, never on the portfolio.
// Bake a lightly defocused image into each SVG so it can also be used
// directly in an <img> without external resources or a live blur filter.
const designs = [
  // Name       Painter         Blur    Avatar    Control
  ["Bloom",    drawAbstract,    5.0,   "user",   "pin"],
  ["Alpine",   drawLandscape,   2.4,   "mark",   "button"],
  ["Indigo",   drawAbstract,    2.6,   "user",   "password"],
  ["Prism",    drawGlass,       2.6,   "mark",   "pin"],
  ["Sound",    drawLandscape,   1.4,   "initial","button"],
  ["Halo",     drawAbstract,    3.2,   "user",   "button"],
  ["Aurora",   drawLandscape,   1.7,   "mark",   "password"],
  ["Dune",     drawAbstract,    2.8,   "initial","pin"],
  ["Eclipse",  drawGlass,       1.2,   "user",   "pin"],
  ["Silk",     drawAbstract,    3.2,   "mark",   "button"],
];

export async function* renderWallpapers() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    for (const draw of new Set(designs.map(([, painter]) => painter))) {
      await page.addScriptTag({ content: draw.toString() });
    }
    for (const [index, [name, draw, blur, avatar, control]] of designs.entries()) {
      const wallpaper = await page.evaluate(({ id, painter, blur }) => {
        const canvas = document.createElement("canvas");
        canvas.width = 900;
        canvas.height = 450;
        window[painter](canvas.getContext("2d"), id);
        const result = canvas.cloneNode();
        const ctx = result.getContext("2d", { alpha: false });
        ctx.filter = `blur(${blur}px)`;
        ctx.drawImage(canvas, -32, -16, 964, 482);
        return result.toDataURL("image/webp", .91);
      }, { id: name.toLowerCase(), painter: draw.name, blur });
      yield { number: index + 1, name, avatar, control, wallpaper };
    }
  } finally {
    await browser.close();
  }
}
