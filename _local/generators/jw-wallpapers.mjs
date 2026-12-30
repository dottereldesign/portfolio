import { chromium } from "playwright";
import { drawSound } from "./jw-landscapes.mjs";

// Bake the blur into the sign-in wallpaper so the portfolio only loads a static image.
export async function renderSound() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: drawSound.toString() });
    const data = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 900;
      canvas.height = 450;
      window.drawSound(canvas.getContext("2d"));
      const result = canvas.cloneNode();
      const ctx = result.getContext("2d", { alpha: false });
      ctx.filter = "blur(1.4px)";
      ctx.drawImage(canvas, -32, -16, 964, 482);
      return result.toDataURL("image/webp", .91);
    });
    return Buffer.from(data.split(",")[1], "base64");
  } finally {
    await browser.close();
  }
}
