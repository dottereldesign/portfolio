// Work lights drawn relative to the foot of the lamp. Both directional
// lights use a local x axis through the lens, towards the keyboard.
const rod = (d, colour, width) => `
  <path d="${d}" fill="none" stroke-width="${width + 2.4}"/>
  <path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}"/>`;

const hinge = (x, y) => `
  <circle cx="${x}" cy="${y}" r="5.1" fill="#636363"/>
  <circle cx="${x}" cy="${y}" r="3.1" fill="#fffef9" stroke-width=".9"/>
  <path d="M${x - 1} ${y + 1}l2 -2"/>`;

const studioShade = "translate(25 -66) rotate(46)";
const studioLamp = `
  <defs>
    <linearGradient id="jw-l7-cone">
      <stop stop-color="#fff8cf"/>
      <stop offset=".42" stop-color="#ffe596" stop-opacity=".57"/>
      <stop offset="1" stop-color="#ffc044" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <path d="M-20 -5H20V0A20 10 0 0 1-20 0Z" fill="#636363"/>
  <ellipse cy="-5" rx="20" ry="10" fill="#d2d2d2"/>
  <path d="M-17 -6Q-14 -13 1 -13" stroke="#fffef9" stroke-width="1.7"/>
  <ellipse cx="-6" cy="-6" rx="8" ry="4" fill="#636363"/>
  <rect x="-10" y="-18" width="8" height="13" rx="2" fill="#b2b2b2"/>
  ${rod("M-10 -15L-42 -55M-2 -21L-34 -61", "#d2d2d2", 3.6)}
  ${rod("M-41 -61L-3 -95M-35 -55L3 -89", "#d2d2d2", 3.6)}
  <g transform="translate(-6 -18) rotate(-38)">
    <path d="M0 -10V-6M0 -34V-38M-6 -6H6M-6 -38H6" stroke-width="2"/>
    <path d="M0 -34l-2 2 4 2 -4 2 4 2 -4 2 4 2 -4 2 4 2 -4 2 4 2 -4 2 2 2" stroke-width="1.3"/>
  </g>
  ${hinge(-6, -18)}
  ${hinge(-38, -58)}
  <g transform="${studioShade}">
    <rect x="-43" y="-6" width="22" height="12" rx="3" fill="#636363"/>
    <path d="M-29 -4v8M-26 -4v8" stroke="#d2d2d2"/>
    <path d="M-24 -8Q-23 -11 -16 -12Q-6 -14 -2 -20H0V20H-2Q-6 14 -16 12Q-23 11 -24 8Z" fill="#fffef9"/>
    <path d="M-23 3Q-12 7 -2 5V18Q-7 12 -16 11Q-23 10 -23 7Z" fill="#d2d2d2" stroke="none"/>
    <path d="M-19 -7Q-11 -8 -7 -10" stroke="#b2b2b2" stroke-width="1.8"/>
    <ellipse rx="7" ry="20" fill="#b2b2b2"/>
    <ellipse rx="5" ry="17" fill="#f0f0f0" stroke-width=".9"/>
    <ellipse rx="3.5" ry="7" fill="#fffef9" stroke-width=".9"/>
  </g>
  ${hinge(0, -92)}
  <g class="lit" clip-path="url(#jw-lamp-spill)" stroke="none">
    <g transform="${studioShade}">
      <path d="M0 -17L118 -51V51L0 17Z" fill="url(#jw-l7-cone)" opacity=".34"/>
      <path d="M0 -15L118 -39V39L0 15Z" fill="url(#jw-l7-cone)" opacity=".48"/>
      <ellipse cx="11" rx="40" ry="36" fill="url(#jw-warm)" opacity=".72"/>
      <ellipse rx="5.6" ry="18" fill="#ffe894"/>
      <ellipse rx="4" ry="15" fill="#fffef9"/>
    </g>
  </g>
  <ellipse cx="10" cy="-5" rx="5" ry="2.8" fill="#303030"/>
  <g class="unlit">
    ${rod("M10 -5L6 -15", "#fabc1c", 4.5)}
    <path d="M5 -15l1 2" stroke="#fff1bc"/>
  </g>
  <g class="lit">
    ${rod("M10 -5L14 -15", "#fabc1c", 4.5)}
    <path d="M13 -15l-1 2" stroke="#fff1bc"/>
  </g>`;

const spotlight = "translate(0 -71) rotate(40)";
const tripodLamp = `
  <defs>
    <linearGradient id="jw-l8-spot">
      <stop stop-color="#fffef9"/>
      <stop offset=".58" stop-color="#fff4c8" stop-opacity=".57"/>
      <stop offset="1" stop-color="#ffda7f" stop-opacity="0"/>
    </linearGradient>
  </defs>
  ${rod("M0 -34L21 -9M0 -34L-24 -3", "#d2d2d2", 4)}
  ${rod("M-13 -15L1 -8 13 -19", "#8a8a8a", 2)}
  ${rod("M-21 -7L-24 -3M18 -13L21 -9", "#303030", 5.8)}
  ${rod("M0 -34L8 11", "#d2d2d2", 4)}
  ${rod("M7 6L8 11", "#303030", 5.8)}
  <rect x="-4" y="-52" width="8" height="19" rx="2" fill="#b2b2b2"/>
  <rect x="-6" y="-39" width="12" height="8" rx="2" fill="#636363"/>
  <path d="M-2 -36H2" stroke="#fffef9"/>
  <g transform="${spotlight}">
    <path d="M-27 -10Q-27 -14 -23 -14H-10V14H-23Q-27 14 -27 10Z" fill="#636363"/>
    <path d="M-22 -12V12" stroke="#d2d2d2"/>
    <rect x="-18" y="-18" width="36" height="36" rx="4" fill="#f0f0f0"/>
    <path d="M-17 7H17V17H-14Q-17 17 -17 14Z" stroke="none" fill="#b2b2b2"/>
    <path d="M-11 -13v3M-7 -13v3M-3 -13v3M1 -13v3M5 -13v3" stroke-width="2"/>
    <path d="M9 -17V17" stroke="#636363" stroke-width="1.7"/>
    <ellipse cx="18" rx="8.8" ry="19.5" fill="#303030"/>
    <ellipse cx="18" rx="6.8" ry="16" fill="#8a8a8a"/>
    <ellipse cx="18" rx="4.5" ry="11" fill="#d2d2d2"/>
    <path d="M19 -8Q22 -3 20 4" stroke="#fffef9" stroke-width="2"/>
    <rect x="-21" y="-7" width="12" height="14" rx="3" fill="#303030"/>
    <g class="unlit">
      <path d="M-19 -5L-11 -4V4L-19 5Z" fill="#fabc1c"/>
      <path d="M-17 -3V3" stroke="#fff5c6" stroke-width="1.8"/>
    </g>
    <g class="lit">
      <path d="M-19 -4L-11 -5V5L-19 4Z" fill="#fabc1c"/>
      <path d="M-13 -3V3" stroke="#fff5c6" stroke-width="1.8"/>
    </g>
  </g>
  ${rod("M0 -46Q-6 -46 -6 -52V-66", "#636363", 5)}
  ${hinge(-6, -66)}
  <g class="lit" stroke="none" clip-path="url(#jw-lamp-spill)">
    <g transform="${spotlight}">
      <path d="M18 -14L124 -24V24L18 14Z" fill="url(#jw-l8-spot)" opacity=".86"/>
      <path d="M18 -8L124 -14V14L18 8Z" fill="url(#jw-l8-spot)" opacity=".66"/>
      <ellipse cx="26" rx="39" ry="29" fill="url(#jw-hot)" opacity=".7"/>
      <ellipse cx="18" rx="6.7" ry="16" fill="#ffe694"/>
      <ellipse cx="18" rx="5" ry="13" fill="#fffef9"/>
    </g>
  </g>
  <g transform="${spotlight}">
    <path d="M16 -19L35 -29 42 -25 22 -15Z" fill="#636363"/>
    <path d="M16 19L35 29 42 25 22 15Z" fill="#303030"/>
    <path d="M20 -19L35 -27M20 19L35 27" stroke="#d2d2d2"/>
  </g>`;

const radioLamp = `
  <defs>
    <linearGradient id="jw-l9-glass">
      <stop stop-color="#ff992c"/>
      <stop offset=".25" stop-color="#ffda68"/>
      <stop offset=".48" stop-color="#fffad5"/>
      <stop offset=".78" stop-color="#ffdf76"/>
      <stop offset="1" stop-color="#ff9e3c"/>
    </linearGradient>
  </defs>
  <g class="lit" stroke="none" clip-path="url(#jw-lamp-spill)">
    <ellipse cy="-39" rx="65" ry="63" fill="url(#jw-amber)" opacity=".86"/>
    <ellipse cy="-39" rx="44" ry="40" fill="url(#jw-hot)"/>
  </g>
  ${rod("M-22 -57H-27V-75Q-27 -94 0 -94T27 -75V-57H22", "#d2d2d2", 2.6)}
  ${rod("M-11 -93Q0 -96 11 -93", "#636363", 5)}
  <path d="M-8 -95Q0 -97 7 -95" stroke="#fffef9"/>
  <ellipse rx="20" ry="10" fill="#303030"/>
  <path d="M-23 -19H23V-4C23 11 -23 11 -23 -4Z" fill="#d2d2d2"/>
  <path d="M-21 -9V-5Q-21 -1 -16 1" stroke="#fffef9" stroke-width="2.1"/>
  <path d="M20 -16V-5Q20 -1 15 1" stroke="#8a8a8a" stroke-width="2.5"/>
  <ellipse cy="-19" rx="23" ry="11" fill="#636363"/>
  <path d="M-19 -58H19V-21C19 -9 -19 -9 -19 -21Z" fill="#f0f0f0"/>
  <path d="M-7 -50H7V-21Q0 -16 -7 -21Z" fill="#b2b2b2" stroke-width=".9"/>
  <g class="lit" stroke="none">
    <path d="M-18.5 -58H18.5V-21C18.5 -10 -18.5 -10 -18.5 -21Z" fill="url(#jw-l9-glass)"/>
    <rect x="-4" y="-48" width="8" height="30" rx="4" fill="#fffef9"/>
  </g>
  <path d="M-15 -45V-26M15 -37V-30" stroke="#fffef9" stroke-width="2.6"/>
  <path d="M-20 -43C-20 -30 20 -30 20 -43M-20 -31C-20 -18 20 -18 20 -31" stroke-width="1"/>
  ${rod("M-12 -51V-14M12 -51V-14", "#8a8a8a", 1.6)}
  <path d="M-23 -60H23V-55C23 -40 -23 -40 -23 -55Z" fill="#636363"/>
  <ellipse cy="-60" rx="23" ry="11" fill="#f0f0f0"/>
  <ellipse cy="-64" rx="14" ry="7" fill="#d2d2d2"/>
  <path d="M-8 -64L-3 -67M-4 -62L3 -66M2 -61L8 -64" stroke-width="2"/>
  <path d="M-11 -53Q1 -50 11 -53" stroke="#fffef9" stroke-width="1.7"/>
  <circle cx="-22" cy="-57" r="3" fill="#b2b2b2"/>
  <circle cx="22" cy="-57" r="3" fill="#b2b2b2"/>
  <path d="M-15 -7V-2M-12 -6V-1M12 -6V-1M15 -7V-2" stroke-width="1.5"/>
  <circle cy="-4" r="9.5" fill="#303030"/>
  <circle cy="-4" r="7.6" fill="#fabc1c" stroke="#fff1b3" stroke-width="1.5" stroke-dasharray=".7 2.3"/>
  <circle cy="-4" r="5.7" fill="#ffdb76" stroke-width=".9"/>
  <g class="unlit"><path d="M0 -4L-3 -7" stroke-width="2.3"/></g>
  <g class="lit"><path d="M0 -4L3 -7" stroke-width="2.3"/></g>`;

export const studio = [studioLamp, tripodLamp, radioLamp];
