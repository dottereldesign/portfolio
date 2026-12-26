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

// Draw the sign-in UI once on a 100 × 50 plane. The flat close-up uses
// these elements directly. Its smaller, oblique counterpart on the desk
// gets a larger account block and shifts the tray along the curved bezel.
const system = `
<g id="jw-system" fill="none" stroke="#fff" stroke-width=".22" stroke-linecap="round" stroke-linejoin="round" opacity=".95">
  <g transform="translate(86 46.2)">
    <path d="M-1.35 -.51Q0 -1.76 1.35 -.51M-.94 -.03Q0 -.95 .94 -.03M-.52 .45Q0 -.08 .52 .45"/>
    <circle cy=".87" r=".19" fill="#fff" stroke="none"/>
  </g>
  <g transform="translate(91 46.2)">
    <circle cy="-1.02" r=".23" fill="#fff"/>
    <path d="M-1.1 -.62Q0 -.24 1.1 -.62M0 -.42V.24L-.6 1.2M0 .24L.6 1.2"/>
  </g>
  <path d="M95.43 45.27A1.09 1.09 0 1 0 96.57 45.27M96 44.91V46.1"/>
</g>`;

function portrait(avatar, mark) {
  if (avatar === "mark") return `
    <circle r="6.55" fill="#101927" fill-opacity=".8" stroke="#fff" stroke-opacity=".26" stroke-width=".12"/>
    <g transform="translate(-3.85 -2.48) scale(.0134)" stroke="none">${mark}</g>`;
  if (avatar === "initial") return `
    <circle r="6.55" fill="#eaf4ff" fill-opacity=".86"/>
    <text fill="#152944" y="2.52" font-size="7.4" font-weight="500">J</text>`;
  return `
    <circle r="6.55" fill="#e2f3ff" fill-opacity=".27"/>
    <g fill="none" stroke="#fff" stroke-width=".54" stroke-linecap="round">
      <circle cy="-1.93" r="1.82"/>
      <path d="M-3.38 3.88a3.38 3.1 0 0 1 6.76 0"/>
    </g>`;
}

function prompt(control) {
  if (control === "button") return `
    <rect x="42" y="30.5" width="16" height="4.35" rx=".48" fill="#f0f6ff" fill-opacity=".19" stroke="#fff" stroke-opacity=".32" stroke-width=".12"/>
    <text x="50" y="33.37" font-size="1.95">Sign in</text>`;
  const pin = control === "pin";
  return `
    <rect x="36" y="30.65" width="28" height="4.15" rx=".52" fill="#141a24" fill-opacity=".79" stroke="#fff" stroke-opacity=".22" stroke-width=".1"/>
    <path d="M36.34 34.76H63.66" stroke="#76d3ff" stroke-width=".23"/>
    <text x="37.25" y="33.35" fill="#e4e7ed" font-size="1.76" text-anchor="start">${pin ? "PIN" : "Password"}</text>
    <path d="M60.62 32.7h1.98m-.89 -.88 .89 .88 -.89 .89" fill="none" stroke="#fff" stroke-width=".2"/>
    <text x="50" y="38.8" font-size="1.61">Sign-in options</text>`;
}

export function monitorScreen({ wallpaper, avatar, control }, mark) {
  return `<g stroke="none">
    <title>Jamie’s sign-in screen</title>
    <path d="M0 0H100V60H0Z" fill="#060807"/>
    ${bios}
    <defs>
      <radialGradient id="jw-dim" cx=".5" cy=".48" r=".64">
        <stop stop-color="#040e24" stop-opacity=".53"/>
        <stop offset=".58" stop-color="#081126" stop-opacity=".24"/>
        <stop offset="1" stop-color="#081126" stop-opacity=".13"/>
      </radialGradient>
    </defs>
    <g data-part="wallpaper" opacity="1" transform="scale(1 1.2)">
      <image id="jw-backdrop" width="100" height="50" href="${wallpaper}"/>
      <path id="jw-shade" data-part="veil" opacity="1" d="M0 0H100V50H0Z" fill="url(#jw-dim)"/>
    </g>
    <g data-part="login" opacity="1">
      <g transform="translate(50 25) scale(1.26 1.5) translate(-50 -25)">
        <g id="jw-account" fill="#fff" font-family="Segoe UI, Arial, sans-serif" text-anchor="middle">
          <g transform="translate(0 ${control === "button" ? 2 : 0})">
            <g transform="translate(50 16)">${portrait(avatar, mark)}</g>
            <text data-account="" x="50" y="27.8" font-weight="500" font-size="4.95">Jamie</text>
            ${prompt(control)}
          </g>
        </g>
      </g>
      <g transform="translate(0 -20.8) skewY(17)">${system}</g>
    </g>
  </g>`;
}
