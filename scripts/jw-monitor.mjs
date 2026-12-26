// Artwork inside the curved 100 × 50 screen. Its upper and lower edges
// bow by 10 units. Static and reduced-motion views show the last frame.
import { readFile } from "node:fs/promises";

const icon = async path => readFile(new URL(`../assets/${path}`, import.meta.url), "utf8");
const chrome = (await icon("laptop/dock/chrome.svg")).match(/<path\b[\s\S]*?(?=<\/svg>)/)[0];
const github = (await icon("toolkit/logos/github-icon.svg")).match(/<path d="([^"]+)"/)[1];

// Compensate for the panel's horizontal stretch when placing round icons.
function chromeIcon(x, y, size) {
  return `<use href="#jw-chrome-icon" transform="translate(${x} ${y}) scale(${size/256} ${size*1.19/256}) translate(-128 -128)"/>`;
}

const bios = `
<g data-part="acer" opacity="0">
  <path d="M0 0H100V60H0Z" fill="#060807"/>
  <g transform="translate(23 12) scale(.84375 1)">
    <g fill="#83b81a" stroke="none">
      <path fill-rule="evenodd" d="M5.2.3Q10.2 0 15.3 0C20.5 0 21.7 1.3 20.6 5.4L17.9 15.6Q13.5 16 6.2 16C1.4 16 0 15 0 12.8C0 8.9 2.4 6 7.2 6H15L15.2 5.2Q15.8 3.1 12.9 3.1H4.4ZM14.3 8.7H8.9C7 8.7 6 9.7 6 11.6Q6 13 8.2 13H13.1Z"/>
      <path d="M34.4.3 33.5 3.2H28.9C26.8 3.2 26 4.1 25.1 7.7C24 11.7 24.1 12.8 26.8 12.8H32.3L31.5 15.7Q29.1 16 24.4 16C18.6 16 17.5 14.7 19.3 7.9C20.9 1.9 22.9 0 29.4 0Q32 0 34.4.3Z"/>
      <path fill-rule="evenodd" d="M37.5 9.2C36.8 12 37.1 12.9 40 12.9H48L47.3 15.6Q44 16 38.8 16C31.5 16 30.2 14.6 31.9 8C33.6 1.6 36 0 43.1 0C50.6 0 51.6 1.5 49.2 9.2ZM38.2 6.4H44.7C45.6 3.2 45.2 2.8 42.4 2.8C39.9 2.8 39 3.3 38.2 6.4Z"/>
      <path d="M48.6 16 52.7.7Q57 0 61 0Q63.1 0 64 .2L63.1 3.4Q60.3 3.2 57.7 3.5L54.4 16Z"/>
    </g>
  </g>
  <g transform="translate(50 38) scale(1 1.19)">
    <circle r="3.6" fill="none" stroke="#344133" stroke-width="1.1"/>
    <path data-part="spinner" d="M0 -3.6A3.6 3.6 0 0 1 3.6 0" fill="none" stroke="#c6ed82" stroke-width="1.3"/>
  </g>
</g>`;

// Layered folds in a blue desktop wallpaper.
const wallpaper = `
<g data-part="wallpaper" opacity="0">
  <linearGradient id="jw-blue" x2=".75" y2="1">
    <stop stop-color="#1eaafa"/><stop offset=".52" stop-color="#1161d3"/><stop offset="1" stop-color="#05206a"/>
  </linearGradient>
  <linearGradient id="jw-fold" x1=".1" y1="0" x2=".65" y2="1">
    <stop stop-color="#8deeff"/><stop offset=".22" stop-color="#0dbdf6"/><stop offset=".58" stop-color="#1877f2"/><stop offset="1" stop-color="#092e97"/>
  </linearGradient>
  <linearGradient id="jw-ribbon" x1=".1" y1=".9" x2=".9" y2=".2">
    <stop stop-color="#031856"/><stop offset=".65" stop-color="#0068eb"/><stop offset="1" stop-color="#58daff"/>
  </linearGradient>
  <path d="M0 0H100V60H0Z" fill="url(#jw-blue)"/>
  <path d="M0 56C18 46 5 20 28 15S45 22 58 7Q62 1 73 0H100V60H0Z" fill="url(#jw-fold)"/>
  <path d="M0 60C28 41 5 29 36 22S60 6 74 4Q86 2 82 15L58 60Z" fill="url(#jw-ribbon)"/>
  <path d="M10 60C42 25 55 54 70 18C77 1 94 0 93 17L84 60Z" fill="url(#jw-fold)"/>
  <path d="M18 60C38 43 64 54 75 29C82 12 88 12 100 11V60Z" fill="url(#jw-ribbon)"/>
  <path d="M39 60C79 45 75 22 100 18V60Z" fill="url(#jw-fold)"/>
  <path d="M58 60C89 47 86 34 100 27V60Z" fill="url(#jw-ribbon)"/>
</g>`;

const signIn = `
<g data-part="login" opacity="0">
  <path d="M0 0H100V60H0Z" fill="#03194c" opacity=".4"/>
  <g transform="translate(50 15) scale(1 1.19)">
    <circle r="8.7" fill="#d8f1ff" fill-opacity=".24"/>
    <g fill="none" stroke="#fff" stroke-width="1.15">
      <circle cy="-2.5" r="2.7"/>
      <path d="M-5 5A5 5 0 0 1 5 5"/>
    </g>
  </g>
  <text x="50" y="32" fill="#fff" font-family="Segoe UI,Arial,sans-serif" font-size="6" font-weight="600" text-anchor="middle">Jamie</text>
  <rect x="33" y="35.5" width="34" height="7.8" rx="1.65" fill="#eef7ff"/>
  <g data-part="password" fill="#14244c">
    <circle cx="37" cy="39.4" r="1.05"/><circle cx="41" cy="39.4" r="1.05"/>
    <circle cx="45" cy="39.4" r="1.05"/><circle cx="49" cy="39.4" r="1.05"/>
  </g>
  <rect data-part="submit" x="59.5" y="36" width="7" height="6.8" rx="1.3" fill="#126bcc"/>
  <path d="M61 39.4H65M63 37.5L65 39.4 63 41.3" fill="none" stroke="#fff" stroke-width=".85"/>
</g>`;

const desktop = `
<g data-part="desktop" opacity="0">
  <path d="M0 51Q50 31 100 51V60Q50 40 0 60Z" fill="#e4f3ff" opacity=".86"/>
  <path d="M31 44h2.6v3H31zM34.1 44h2.6v3h-2.6zM31 47.6h2.6v3H31zM34.1 47.6h2.6v3h-2.6z" fill="#0975e4"/>
  <path d="M41 43H44L45 44H48V49H41Z" fill="#f89e16"/>
  <path d="M41 45H48V49H41Z" fill="#ffda58"/>
  <rect x="63" y="44" width="7" height="6.5" rx=".7" fill="#222d45"/>
  <path d="M64.5 45.5l1.5 1.5-1.5 1.5m2.5 0h1.5" stroke="#fff" stroke-width=".75" fill="none"/>
  <g transform="translate(55.5 45.5)">
    <g data-part="launcher">${chromeIcon(0, 0, 7)}</g>
  </g>
  <path data-part="pointer" d="M0 0L.4 10 3.3 7 5.2 11 7 10 5 6 9 5.4Z" fill="#fff" stroke="#122449" stroke-width=".9"/>
</g>`;

const browser = `
<g data-part="chrome" opacity="1">
  <path d="M0 0H100V60H0Z" fill="#202124"/>
  ${chromeIcon(50, 29, 24)}
  <g data-part="github" opacity="1">
    <path fill="#0d1117" d="M0 0H100V60H0Z"/>
    <path fill="#f0f6fc" transform="translate(50 29) scale(.078125 .09375) translate(-128 -125)" d="${github}"/>
  </g>
  <g data-part="toolbar">
    <path d="M0 0H100V19Q50 -1 0 19Z" fill="#30343b"/>
    <path d="M0 19Q50 -1 100 19" fill="none" stroke="#484f58" stroke-width=".55"/>
    ${chromeIcon(5.5, 12.6, 5.7)}
    <path d="M12 11l-2 -1.5 2 -3M10 9.5l4 -1.3" stroke="#e6edf3" stroke-width=".85" fill="none"/>
    <path d="M19 8.4Q50 .6 81 8.4" stroke="#161b22" stroke-width="5.6" fill="none"/>
    <text x="50" y="5.9" fill="#e6edf3" font-family="Arial,sans-serif" font-size="4.1" text-anchor="middle">github.com</text>
    <circle cx="88" cy="10.2" r="1.75" fill="#58a6ff"/>
    <path d="M95 10v.1m0 1.9v.1m0 1.9v.1" stroke="#f0f6fc" stroke-width="1.3"/>
    <path data-part="loading" opacity="0" d="M0 19Q50 -1 100 19" fill="none" stroke="#58a6ff" stroke-width="1.4" pathLength="100" stroke-dasharray="100 100"/>
  </g>
</g>`;

export const monitorScreen = `<g stroke="none">
  <title>GitHub in Chrome</title>
  <defs><g id="jw-chrome-icon">${chrome}</g></defs>
${bios}
${wallpaper}
${signIn}
${desktop}
${browser}
</g>`;
