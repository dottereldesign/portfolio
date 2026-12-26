// Artwork inside the curved 100 × 50 screen. Its upper and lower edges
// bow by 10 units. Static and reduced-motion views show the last frame.

const bios = `
<g data-part="acer" opacity="0">
  <g transform="translate(23 12) scale(.84375 1)">
    <g fill="#83b81a" stroke="none">
      <path fill-rule="evenodd" d="M5.2.3Q10.2 0 15.3 0C20.5 0 21.7 1.3 20.6 5.4L17.9 15.6Q13.5 16 6.2 16C1.4 16 0 15 0 12.8C0 8.9 2.4 6 7.2 6H15L15.2 5.2Q15.8 3.1 12.9 3.1H4.4ZM14.3 8.7H8.9C7 8.7 6 9.7 6 11.6Q6 13 8.2 13H13.1Z"/>
      <path d="M34.4.3 33.5 3.2H28.9C26.8 3.2 26 4.1 25.1 7.7C24 11.7 24.1 12.8 26.8 12.8H32.3L31.5 15.7Q29.1 16 24.4 16C18.6 16 17.5 14.7 19.3 7.9C20.9 1.9 22.9 0 29.4 0Q32 0 34.4.3Z"/>
      <path fill-rule="evenodd" d="M37.5 9.2C36.8 12 37.1 12.9 40 12.9H48L47.3 15.6Q44 16 38.8 16C31.5 16 30.2 14.6 31.9 8C33.6 1.6 36 0 43.1 0C50.6 0 51.6 1.5 49.2 9.2ZM38.2 6.4H44.7C45.6 3.2 45.2 2.8 42.4 2.8C39.9 2.8 39 3.3 38.2 6.4Z"/>
      <path d="M48.6 16 52.7.7Q57 0 61 0Q63.1 0 64 .2L63.1 3.4Q60.3 3.2 57.7 3.5L54.4 16Z"/>
    </g>
  </g>
  <g transform="translate(50 38) scale(1 1.19)">
    <circle data-part="spinner" r="3.5" pathLength="100" fill="none" stroke="#f2f4f7"
      stroke-linecap="round" stroke-width="1.05" stroke-dasharray="28 100"/>
  </g>
</g>`;

// Blue folds behind a diffused sign-in background. Both layers stay at
// full size while the monitor wakes, including at the curved edges.
const wallpaper = `
<g data-part="wallpaper" opacity="1">
  <defs>
    <linearGradient id="jw-blue" x1="0" y1="0" x2=".85" y2="1">
      <stop stop-color="#70b9e1"/><stop offset=".48" stop-color="#3071b5"/><stop offset="1" stop-color="#0e295d"/>
    </linearGradient>
    <linearGradient id="jw-fold" x1=".08" y1=".3" x2=".72" y2=".76">
      <stop stop-color="#89e0fa"/><stop offset=".34" stop-color="#3e9cfa"/><stop offset=".77" stop-color="#1056cc"/><stop offset="1" stop-color="#0b3280"/>
    </linearGradient>
    <linearGradient id="jw-ribbon" x1="0" y1=".95" x2=".85" y2=".05">
      <stop stop-color="#102961"/><stop offset=".6" stop-color="#1263d4"/><stop offset="1" stop-color="#69daff"/>
    </linearGradient>
    <radialGradient id="jw-veil" cx=".48" cy=".42" r=".62">
      <stop stop-color="#102d64" stop-opacity=".9"/><stop offset=".57" stop-color="#123d83" stop-opacity=".72"/>
      <stop offset="1" stop-color="#528ed3" stop-opacity=".42"/>
    </radialGradient>
  </defs>
  <path d="M0 0H100V60H0Z" fill="url(#jw-blue)"/>
  <path d="M0 53C20 41 3 19 28 15S45 22 58 7Q62 1 73 0H100V60H0Z" fill="url(#jw-fold)"/>
  <path d="M0 60C28 41 5 29 36 22S60 6 74 4Q86 2 82 15L58 60Z" fill="url(#jw-ribbon)"/>
  <path d="M10 60C42 25 55 54 70 18C77 1 94 0 93 17L84 60Z" fill="url(#jw-fold)"/>
  <path d="M18 60C38 43 64 54 75 29C82 12 88 12 100 11V60Z" fill="url(#jw-ribbon)"/>
  <path d="M39 60C79 45 75 22 100 18V60Z" fill="url(#jw-fold)"/>
  <path data-part="veil" d="M0 0H100V60H0Z" fill="url(#jw-veil)" opacity="1"/>
</g>`;

const signIn = `
<g data-part="login" fill="#fff" opacity="1">
  <g transform="translate(50 14) scale(1 1.19)">
    <circle r="8.6" fill="#e5f2ff" fill-opacity=".27"/>
    <g fill="none" stroke="#fff" stroke-width="1.05">
      <circle cy="-2.25" r="2.55"/>
      <path d="M-4.8 5A4.8 4.8 0 0 1 4.8 5"/>
    </g>
  </g>
  <text x="50" y="32.6" font-family="Segoe UI,Arial,sans-serif" font-size="8" font-weight="500" text-anchor="middle">Jamie</text>
  <rect x="34" y="36.5" width="32" height="7.2" rx="1.4" fill="#0e203a" fill-opacity=".66" stroke="#fff" stroke-opacity=".42" stroke-width=".45"/>
  <path d="M35 43.6H65" stroke="#83d9ff" stroke-width=".75"/>
  <path d="M60 40H63.8M62.2 38.1L64 40 62.2 41.9" fill="none" stroke="#fff" stroke-width=".72"/>
  <g fill="none" stroke="white" stroke-width=".7" opacity=".86" transform="translate(92 52) skewY(18)">
    <path d="M-10 -1Q-7.5 -3.3 -5 -1M-9 .1Q-7.5 -1.3 -6 .1M-8 1.2H-7"/>
    <path d="M-1.2 -1.4A2 2 0 1 0 1.2 -1.4M0 -2.8V0"/>
  </g>
</g>`;

export const monitorScreen = `<g stroke="none">
  <title>Jamie’s sign-in screen</title>
  <path d="M0 0H100V60H0Z" fill="#060807"/>
  ${bios}
  ${wallpaper}
  ${signIn}
</g>`;
