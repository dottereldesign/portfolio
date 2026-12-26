// Orbit's flat LED face is set forward of the graphite rim. The stem meets
// the low point of the tilted ellipse, leaving the whole centre open.
const orbit = `
  <g class="lit" stroke="none" transform="translate(8 -57) rotate(20)">
    <ellipse rx="53" ry="68" fill="url(#jw-warm)" opacity=".64"/>
    <ellipse rx="23" ry="33" stroke="#ffcf62" stroke-width="18" opacity=".09"/>
    <ellipse rx="23" ry="33" stroke="#ffe476" stroke-width="11" opacity=".23"/>
  </g>
  <path d="M-20 -5v5a20 10 0 0 0 40 0v-5Z" fill="#636363"/>
  <ellipse cy="-5" rx="20" ry="10" fill="#303030"/>
  <path d="M-17 -3Q-12 3 1 3" stroke="#8a8a8a"/>
  <ellipse cx="-2" cy="-6" rx="6.5" ry="3.3" fill="#636363"/>
  <path d="M-5 -6v-17h6v17Q-2 -3 -5 -6Z" fill="#b2b2b2"/>
  <path d="M-3 -7v-14" stroke="#fffef9"/>
  <g transform="translate(8 -57) rotate(20)">
    <ellipse cx="2.6" cy="-1.6" rx="23" ry="33" stroke-width="8.5"/>
    <ellipse cx="2.6" cy="-1.6" rx="23" ry="33" stroke="#8a8a8a" stroke-width="6"/>
    <ellipse rx="23" ry="33" stroke-width="8.5"/>
    <g class="unlit">
      <ellipse rx="23" ry="33" stroke="#f0f0f0" stroke-width="5.4"/>
    </g>
    <g class="lit">
      <ellipse rx="23" ry="33" stroke="#ffdc76" stroke-width="6.8"/>
      <ellipse rx="23" ry="33" stroke="#fffff3" stroke-width="4.5"/>
    </g>
  </g>
  <ellipse cx="8" cy="-3" rx="5.2" ry="3.2" fill="#fabc1c"/>
  <g class="lit" stroke="none">
    <ellipse cx="8" cy="-3" rx="11" ry="7" fill="url(#jw-hot)"/>
  </g>`;

// The curved ribs follow the glass, widening towards the lip. The crown
// sinks into the collar and the frosted shade lights from its centre.
const opal = `
  <defs>
    <radialGradient id="jw-l5-glass" cx=".48" cy=".65" r=".66">
      <stop stop-color="#fffef9"/>
      <stop offset=".34" stop-color="#fffbd7"/>
      <stop offset=".76" stop-color="#ffdb82"/>
      <stop offset="1" stop-color="#ffb741"/>
    </radialGradient>
    <path id="jw-l5-dome" d="M-34 -44C-34 -61 -21 -76 0 -76S34 -61 34 -44C34 -22 -34 -22 -34 -44Z"/>
  </defs>
  <g class="lit" stroke="none">
    <ellipse cy="-44" rx="65" ry="61" fill="url(#jw-amber)" opacity=".64"/>
    <ellipse cy="-50" rx="52" ry="47" fill="url(#jw-warm)" opacity=".87"/>
  </g>
  <ellipse rx="18" ry="9" fill="#8a8a8a"/>
  <path d="M-18 -3C-18 -11 -8 -10 -8 -26V-40H8V-26C8 -10 18 -11 18 -3C18 9 -18 9 -18 -3Z" fill="#f0f0f0"/>
  <path d="M1 -33H7V-26C7 -10 17 -10 17 -3Q17 4 0 5C12 -1 2 -9 1 -21Z" stroke="none" fill="#b2b2b2"/>
  <g class="lit" stroke="none">
    <ellipse cy="-25" rx="21" ry="31" fill="url(#jw-warm)"/>
  </g>
  <use href="#jw-l5-dome" fill="#f0f0f0"/>
  <g class="lit">
    <use href="#jw-l5-dome" fill="url(#jw-l5-glass)"/>
  </g>
  <path d="M0 -74Q-31 -68 -29 -38M0 -74Q-19 -66 -18 -32M0 -74Q-7 -61 -6 -30M0 -74Q7 -61 6 -30M0 -74Q19 -66 18 -32M0 -74Q31 -68 29 -38" opacity=".24" stroke-width="1"/>
  <path d="M-17 -67Q-24 -61 -25 -51M-11 -66Q-15 -59 -15 -56" stroke="#fffef9" stroke-width="3.2"/>
  <path d="M-32 -42C-29 -26 29 -26 32 -42" stroke="#fffef9" stroke-width="2"/>
  <ellipse cy="-75" rx="8" ry="4" fill="#8a8a8a"/>
  <g class="unlit">
    <path d="M-6 -81h12v6a6 3 0 0 1 -12 0Z" fill="#b88442"/>
    <ellipse cy="-81" rx="6" ry="3" fill="#fabc1c"/>
  </g>
  <g class="lit">
    <ellipse cy="-76" rx="6" ry="3" fill="#ffda60"/>
  </g>`;

// Eclipse brackets a floating opal sphere. The inward edge catches the
// reflection, while the graphite back stays dark even with the light on.
const eclipse = `
  <defs>
    <radialGradient id="jw-l6-moon" cx=".35" cy=".32" r=".74">
      <stop stop-color="#fffef9"/>
      <stop offset=".64" stop-color="#fff7bf"/>
      <stop offset=".98" stop-color="#ffc04d"/>
    </radialGradient>
  </defs>
  <path d="M-18 -6V0a18 9 0 0 0 36 0V-6Z" fill="#636363"/>
  <ellipse cy="-6" rx="18" ry="9" fill="#303030"/>
  <ellipse cy="-7" rx="9" ry="4.5" fill="#b2b2b2"/>
  <path d="M-5 -7V-19H5V-7Q0 -4 -5 -7Z" fill="#8a8a8a"/>
  <path d="M12 -93C-40 -97 -47 -13 12 -13L18 -16C-16 -23 -19 -75 18 -90Z" fill="#636363"/>
  <path d="M12 -93C-43 -80 -37 -13 12 -13C-25 -26 -23 -77 12 -93Z" fill="#303030"/>
  <path d="M12 -93L18 -90C-19 -75 -16 -23 18 -16L12 -13C-25 -26 -23 -77 12 -93Z" fill="#d2d2d2"/>
  <path d="M-24 -50Q-26 -66 -13 -78" stroke="#8a8a8a" stroke-width="1.6"/>
  <g class="unlit">
    <circle cx="12" cy="-52" r="15" fill="#fffef9"/>
    <path d="M21 -62C27 -51 16 -38 4 -41A14 14 0 0 0 21 -62Z" fill="#d2d2d2" stroke="none"/>
    <path d="M-2 -56C-6 -45 21 -40 26 -51" stroke-width="3.4"/>
    <path d="M-2 -56C-6 -45 21 -40 26 -51" stroke="#fabc1c" stroke-width="1.9"/>
  </g>
  <g class="lit" stroke="none">
    <path d="M12 -93L18 -90C-19 -75 -16 -23 18 -16L12 -13C-25 -26 -23 -77 12 -93Z" fill="#ffdf84" stroke="#191a17"/>
    <circle cx="12" cy="-52" r="53" fill="url(#jw-amber)" opacity=".77"/>
    <circle cx="12" cy="-52" r="35" fill="url(#jw-hot)"/>
    <circle cx="12" cy="-52" r="15" fill="url(#jw-l6-moon)" stroke="#fff7bf"/>
    <path d="M-2 -56C-6 -45 21 -40 26 -51" stroke="#ffbd39" stroke-width="1.8"/>
  </g>`;

export const sculptural = [orbit, opal, eclipse];
