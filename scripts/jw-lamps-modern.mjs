// Draw in the J's projected plane. The hanging chain and slider live in
// the interactive layer so they can track the pointer during a gesture.
export const arc = `
  <ellipse rx="19" ry="10" fill="#636363"/>
  <path d="M-19 0V-5H19V0A19 10 0 0 1 -19 0Z" fill="#8a8a8a"/>
  <ellipse cy="-5" rx="19" ry="10" fill="#f0f0f0"/>
  <ellipse cx="-5" cy="-7" rx="7" ry="4" fill="#303030"/>
  <path d="M-5 -8C-54 -59 -26 -119 12 -98Q22 -92 22 -81" stroke-width="8"/>
  <path d="M-5 -8C-54 -59 -26 -119 12 -98Q22 -92 22 -81" stroke="#b2b2b2" stroke-width="5.5"/>
  <path d="M-7 -8C-55 -61 -24 -120 12 -99" stroke="#fffef9" stroke-width="1.7"/>
  <path d="M-12 -9L-3 -14 1 -8Q-3 -2 -9 -5Z" fill="#636363"/>
  <g transform="translate(22 -62) rotate(-11)">
    <rect x="-5" y="-24" width="10" height="12" rx="3" fill="#303030"/>
    <path d="M-26 0C-22 -28 22 -28 26 0Z" fill="#303030"/>
    <path d="M-23 -4Q-19 -18 -4 -19Q-13 -16 -14 -5Z" fill="#636363" stroke="none"/>
    <path d="M-19 -9Q-16 -14 -11 -15" stroke="#fffef9" stroke-width="2"/>
    <path d="M-26 0Q0 -10 26 0" stroke="#8a8a8a" stroke-width="2.8"/>
    <ellipse rx="26" ry="6" fill="#b2b2b2"/>
    <ellipse rx="21" ry="4" fill="#fffef9"/>
  </g>
  <g class="lit" stroke="none" clip-path="url(#jw-lamp-spill)">
    <g transform="translate(22 -62) rotate(-11)">
      <path d="M-25 0L-40 81H82L25 0Z" fill="url(#jw-down)" opacity=".57"/>
      <ellipse cy="21" rx="41" ry="39" fill="url(#jw-warm)" opacity=".8"/>
      <ellipse rx="25" ry="5.6" fill="#ffcf53"/>
      <ellipse rx="22.5" ry="4.4" fill="#fffef9"/>
    </g>
  </g>`;

// A straight, edge-lit task light with a sliding brass contact in the foot.
export const blade = `
  <path d="M-24 -8L1 -21L24 -8V-1L0 12L-24 -1Z" fill="#303030"/>
  <path d="M-24 -8L1 -21L24 -8L0 5Z" fill="#636363"/>
  <path d="M-23 -7L0 5L23 -7" stroke="#b2b2b2"/>
  <path d="M-13 -9L-34 -97L-27 -94L-7 -6Z" fill="#303030"/>
  <path d="M-34 -97L-28 -100L-21 -97L-1 -10L-7 -6L-27 -94Z" fill="#d2d2d2"/>
  <path d="M-25 -92L-6 -12" stroke="#fffef9" stroke-width="1.8"/>
  <circle cx="-28" cy="-97" r="5" fill="#636363"/>
  <circle cx="-28" cy="-97" r="2" fill="#d2d2d2"/>
  <path d="M-31 -100L-20 -106L52 -66L41 -60Z" fill="#f0f0f0"/>
  <path d="M-31 -100L41 -60V-52L-31 -92Z" fill="#303030"/>
  <path d="M41 -60L52 -66V-58L41 -52Z" fill="#8a8a8a"/>
  <path d="M-22 -89L37 -56" stroke="#fffef9" stroke-width="2.3"/>
  <g class="lit" stroke="none" clip-path="url(#jw-lamp-spill)">
    <path d="M-22 -89L37 -56L149 45L-15 0Z" fill="url(#jw-down)" opacity=".56"/>
    <ellipse transform="translate(18 -58) rotate(29)" rx="60" ry="27" fill="url(#jw-warm)" opacity=".86"/>
    <path d="M-22 -89L37 -56" stroke="#ffe482" stroke-width="6"/>
    <path d="M-22 -89L37 -56" stroke="#fffef9" stroke-width="3.4"/>
  </g>
  <path d="M-3 -3L13 -12" stroke-width="7"/>
  <path d="M-3 -3L13 -12" stroke="#b2b2b2" stroke-width="3.5"/>`;

// A single folded strip of aluminium, with a hinged end cap.
export const fold = `
  <path d="M-25 -12L-6 -22L26 -4V2L7 13L-25 -5Z" fill="#8a8a8a"/>
  <path d="M-25 -12L-6 -22L26 -4L7 7Z" fill="#f0f0f0"/>
  <path d="M7 7V13M-21 -5L2 8" stroke="#fffef9"/>
  <path d="M-25 -12L5 -51L-31 -89L-11 -100L25 -62L-6 -22Z" fill="#d2d2d2"/>
  <path d="M5 -51L25 -62L-6 -22L-25 -12Z" fill="#636363"/>
  <path d="M-25 -12L5 -51L-31 -89L-23 -85L13 -47L-13 -5Z" fill="#fffef9"/>
  <path d="M-31 -89L-11 -100L48 -79L27 -68Z" fill="#fffef9"/>
  <path d="M-31 -89L27 -68V-59L-22 -77Z" fill="#b2b2b2"/>
  <path d="M27 -68L48 -79V-70L27 -59Z" fill="#303030"/>
  <path d="M-14 -76L25 -62" stroke="#fffef9" stroke-width="2.5"/>
  <g class="lit" stroke="none" clip-path="url(#jw-lamp-spill)">
    <path d="M-14 -76L25 -62L119 14L54 -6Z" fill="url(#jw-down)"/>
    <path d="M-14 -76L25 -62L86 14L48 -4Z" fill="url(#jw-down)" opacity=".52"/>
    <ellipse transform="translate(15 -64) rotate(20)" rx="51" ry="24" fill="url(#jw-hot)" opacity=".85"/>
    <path d="M-14 -76L25 -62" stroke="#fff8bb" stroke-width="4"/>
  </g>
  <g class="unlit"><path d="M30 -65L45 -73V-66L30 -58Z" fill="#fabc1c"/></g>
  <g class="lit"><path d="M30 -68L45 -76V-71L30 -63Z" fill="#ffe887"/></g>`;

// Frosted glass diffuser over a square plinth. The mechanical key sits
// proud of the glass when off and latches flush when pressed.
export const pixel = `
  <defs>
    <linearGradient id="jw-l10-face" x2="0" y2="1">
      <stop stop-color="#fff9da"/>
      <stop offset=".42" stop-color="#fabc1c"/>
      <stop offset="1" stop-color="#ff833e"/>
    </linearGradient>
    <linearGradient id="jw-l10-side" x2="0" y2="1">
      <stop stop-color="#fffef9"/>
      <stop offset=".52" stop-color="#0dbdf6"/>
      <stop offset="1" stop-color="#1877f2"/>
    </linearGradient>
  </defs>
  <g class="lit" stroke="none">
    <ellipse cx="-15" cy="-36" rx="59" ry="65" fill="url(#jw-amber)" opacity=".81"/>
    <ellipse cx="22" cy="-36" rx="55" ry="60" fill="url(#jw-l10-bloom)" opacity=".85"/>
  </g>
  <path d="M-32 -11L0 -29L32 -11V-2L0 16L-32 -2Z" fill="#303030"/>
  <path d="M-32 -11L0 -29L32 -11L0 7Z" fill="#8a8a8a"/>
  <path d="M-28 -11V-55L0 -71L28 -55V-11L0 5Z" fill="#f0f0f0"/>
  <path d="M0 -39L28 -55V-11L0 5Z" fill="#b2b2b2"/>
  <g class="lit">
    <path d="M-28 -55L0 -39V5L-28 -11Z" fill="url(#jw-l10-face)"/>
    <path d="M0 -39L28 -55V-11L0 5Z" fill="url(#jw-l10-side)"/>
  </g>
  <path d="M-28 -55L0 -71L28 -55L0 -39Z" fill="#fffef9"/>
  <path d="M-24 -49V-16L-19 -13M23 -48V-43" stroke-width="2.2" stroke="#fffef9"/>
  <path d="M-15 -55L0 -64L15 -55L0 -46Z" fill="#303030"/>
  <g class="unlit">
    <path d="M-13 -55L-10 -65L0 -71L10 -65L13 -55L0 -48Z" fill="#ff833e"/>
    <path d="M-10 -65L0 -71L10 -65L0 -59Z" fill="#fabc1c"/>
    <path d="M0 -59V-49"/>
  </g>
  <g class="lit"><path d="M-12 -56L0 -63L12 -56L0 -49Z" fill="#fabc1c"/></g>`;
