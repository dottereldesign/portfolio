// The torso pivots at the hips. The head pivots at the chin, with the
// expression on its own plane so the eyes can lead the turn.
export const popStyles = [
  {
    name: "Pixel",
    skin: "#efa66e", sleeve: "#2975f4", pants: "#2c2f2f", shoe: "#fffef9",
    ink: "#191a17", accent: "#f7b526", armWidth: 12, legWidth: 14,
    torso: `
      <g stroke="none">
        <path fill="#191a17" d="M-18-4h-2v-36h4v-4h8v-4h18v2h4v2h4v4h2v36h-2v6h-36Z"/>
        <path fill="#2975f4" d="M-16-6v-32h2v-4h10v-4H8v2h4v2h4v4h2v30h-2v6h-30v-4Z"/>
        <path fill="#19479e" d="M-16-4v-32h4v6h2v16h4v4H8v2h8v8h-32Z"/>
        <path fill="#0fbceb" d="M-14-38v-4H0v4Zm26-4h4v4h-4Zm4 6h2v12h-2Z"/>
        <path fill="#191a17" d="M-6-46H10v4H8v2H0v-2h-4v-2h-2Z"/>
        <path fill="#fffef9" d="M-4-44H0v2H8v-2h4v4H8v2H0v-2h-4Zm0 10h4v2h4v2h4v2h4v2H8v2H6v4H4v-2H2v-4H0v2h-4Z"/>
        <path fill="#f7b526" d="M-2-32h2v2h4v2h2v2H2v-2H0v2h-2Z"/>
        <path fill="#191a17" d="M-16-8h8v2h-8Zm12 2h20v2H-4Z"/>
        <path fill="#f7b526" d="M-12-8h4v4h-4Z"/>
      </g>`,
    head: `
      <g stroke="none">
        <path fill="#191a17" d="M-18-24v-10h2v-4h4v-4h6v-2H8v2h6v4h4v6h2v18h-2v6h-2v4h-4v2H8v2H-4v-2h-6v-4h-4v-6h-4v-2h-2v-10Z"/>
        <path fill="#efa66e" d="M-16-22v-10h2v-6h4v-2h6v-2H6v2h6v2h4v6h2v18h-2v6h-4v4H-4v-2h-6v-6h-4v-2h-4v-8Z"/>
        <path fill="#c17051" d="M-16-22v-10h2v-4h4v-2h2v4h-2v6h-2v8h2v4h2v4h4v4h4v4h-6v-2h-4v-6h-4v-2h-4v-8Z"/>
        <path fill="#ffc691" d="M-6-30v-6h4v-4h12v2h4v4h2v8h-4v-2H0v-2Z"/>
        <path fill="#fff3ce" d="M0-36h2v-2h6v2H4v2H0Zm10 2h2v2h-2Z"/>
        <path fill="#191a17" d="M-18-22h6v2h2v4h-2v-2h-4v-2h-2Z"/>
        <path fill="#65423a" d="M-12-16h2v4h4v2h4v4h14v-2h4v2h-2v2h-4v2H-4v-2h-4v-2h-2v-4h-2Z"/>
        <g data-face>
          <path fill="#191a17" d="M-8-24h6v2h4v2h-6v-2h-4Zm16 0h6v2H8Z"/>
          <path fill="#fffef9" d="M-6-18h8v4h-8Zm14 0h6v4H8Z"/>
          <path fill="#191a17" d="M-2-18h4v6h-4Zm12 0h4v6h-4Z"/>
          <path fill="#fffef9" d="M-2-18h2v2h-2Zm12 0h2v2h-2Z"/>
          <path fill="#c17051" d="M6-16h2v2h2v2H4v-2h2Z"/>
          <path fill="#65423a" d="M0-10h10v2H0Z"/>
          <path fill="#191a17" d="M0-8h10v-2h2v4h-2v2H0Z"/>
          <path fill="#fffef9" d="M2-8h8v2H2Z"/>
        </g>
      </g>`,
  },
  {
    name: "Block",
    skin: "#eab17c", sleeve: "#f7b526", pants: "#424548", shoe: "#191a17",
    ink: "#2c2f2f", accent: "#ff8348", armWidth: 15, legWidth: 18,
    torso: `
      <path fill="#f7b526" d="m-19-39 3-4 12-5 16 1 7 5 1 34-3 9-25 2-10-4Z"/>
      <path fill="#dd8321" d="m-19-39 11 2V3l-10-4Z"/>
      <path fill="#ffda78" stroke="none" d="m-16-42 12-5 15 1 6 4-23 3Z"/>
      <path fill="#fffef9" d="M-6-47q3 7 12 7l3 6 4-7 1-5-4-2Z"/>
      <path stroke="#aa601c" stroke-width="1.1" d="M8-35 9 0m-17-4 25-2"/>
      <path fill="#ffda78" d="M-5-31H6v11l-5 2-6-2Zm16-1 7-1v11l-3 2-4-1Z"/>
      <path fill="#fffef9" d="M-5-31H6v4H-5Zm16-1 7-1v4l-7 1Z"/>
      <path stroke="#2975f4" stroke-width="2.2" d="M2-33v7"/>
      <path stroke="#fff3ce" stroke-width="1.8" d="M-5-36H3m14-2v3M-5-7h8"/>`,
    head: `
      <path fill="#d28c57" d="M-20-32q0-6 5-8l8-3q4-1 8 0l15 3q4 1 4 7l-1 24q0 6-5 7L-4 0q-4 0-7-2l-6-4q-3-2-3-6Z"/>
      <path fill="#eab17c" stroke-width="1" d="M-12-30q0-6 6-7l21-2q5 0 5 5L19-9q0 6-5 7L-5 0q-7 0-7-6Z"/>
      <path fill="#ffdca5" stroke="none" d="m-17-37 10-5 9 .2 12 2-22 2-4 3Z"/>
      <path stroke="#fffef9" stroke-width="2.4" d="M-9-31q0-3 4-3l9-1m5-.5 2-.2"/>
      <path fill="#d28c57" d="M-16-19q-7-5-7 2v3q0 4 5 5l3-1Z"/>
      <path stroke="#99553b" d="m-20-16 2 1v2"/>
      <path fill="#b87148" stroke="none" d="M-11-15v9q0 6 6 5l18-2q4 0 5-5l-5 2-15 1q-5 0-7-10Z"/>
      <path stroke-width="2.6" d="m-18-22 12 2"/>
      <g data-face>
        <path stroke-width="2.4" d="m-8-26 7-1m10-1 5-1"/>
        <g fill="#fffef9" stroke-width="2.7" transform="skewY(-5)">
          <rect x="-10" y="-24" width="13" height="12" rx="3.8"/>
          <rect x="7" y="-24" width="11" height="12" rx="3.8"/>
          <path d="M3-20q2-2 4 0"/>
        </g>
        <path stroke-width="3.4" d="M-2-19v3m15-4v3"/>
        <path fill="#ffdba4" stroke-width="1.2" d="m5-16 4 2-1 2-4 1"/>
        <path stroke-width="2" d="M1-8q6 3 11-2"/>
      </g>`,
  },
  {
    name: "Noir",
    skin: "#e2b598", sleeve: "#424548", pants: "#2c2f2f", shoe: "#191a17",
    ink: "#191a17", accent: "#ff8348", armWidth: 12, legWidth: 14,
    torso: `
      <path fill="#424548" d="m-20-40 3-3 12-5 11-1 10 5 4 4-3 20 1 19Q12 3 6-3 1 2-17 2l2-20Z"/>
      <path fill="#191a17" stroke="none" d="m-15-41 6 6 10 14-10-5 6 7-7-4 9 13-10-4 2 4-6 6 1-19Z"/>
      <path fill="#fffef9" d="m-7-47 5-2 13 1 3 4-7 23Z"/>
      <path fill="#8e8f90" d="m1-48 6 9 4-8Z"/>
      <path fill="#595d60" d="m-6-49-8 8 6 1-4 3L7-16 0-39Zm13 33 10-21-3-2 3-1-5-8Z"/>
      <path stroke="#e2e1de" stroke-width=".9" d="m-10-40-5-1-4 2m8 2L4-21m11-15-5 10"/>
      <path stroke-width="1.2" d="M7-37v10m-2 7L-6-26M7-16 6-3m-11-9-8 1m23-1 6-1"/>
      <path fill="#ff8348" stroke-width="1" d="m11-30 3-4 1 2 3-2-1 4Z"/>
      <circle cx="4" cy="-12" r="1.5" fill="#e2e1de"/>`,
    head: `
      <path fill="#e2b598" d="M-16-21c-2-5-2-15 5-20 5-4 16-5 23 1q7 6 5 17l1 6-2 8-7 8-7 1-11-5-5-9-3-2Z"/>
      <path fill="#b07659" stroke="none" d="M-1-43q-14 6-7 17l4 1-1 5 4 4-3 6 9 8-9-2-10-13-2-10 2-10 6-5Z"/>
      <path fill="#191a17" stroke="none" d="M-15-21q-5-18 11-22-9 6-8 13l1 5 3 3-1 2 5 6-1 4 5 5 3 1 7-1 5-4-5 8-8 1-11-5-5-8Z"/>
      <path fill="#fff0d9" stroke="none" d="M0-41q11-2 15 9l-6-4Zm14 11 2 3-1 4-7-2Zm-6 15 2-3 5-1-2 4Z"/>
      <path fill="#e2b598" d="M-12-21q-6-6-7 0-1 9 7 9"/>
      <path stroke-width="1.2" d="m-16-20 2 1-1 2 2 2m1-16 1-3m-2 2 2-5m7 10 4 1"/>
      <g data-face>
        <path fill="#191a17" stroke="none" d="m-7-22 5-3 5 2-1 1.7-5-1Zm14 0 4-3 3 1.5-3 .6-4 2Z"/>
        <path fill="#fffef9" stroke-width="1" d="m-6-19 3-1 6 1-2 2-4-.2Zm14-.2 2-1.5 3 .3-1 2.4H9Z"/>
        <path stroke-width="2.5" d="M0-19v1m11-2-.2 1"/>
        <path fill="#b07659" stroke-width="1.1" d="m6-19 3 5-4 1-2-1"/>
        <path fill="#424548" stroke="none" d="m-3-8 4-4h8l4 2-2 .7-5-1-4 1.4Z"/>
        <path stroke-width="1.4" d="m0-8 4 .8 6-1.2"/>
        <path stroke-width=".8" d="m2-5 1-1m2 1 1-1m-9-8 2-1m-5 3-1 2m2 0-1 2m3 1-1 1m2 1 1-1"/>
      </g>`,
  },
  {
    name: "Bauhaus",
    skin: "#f7b526", sleeve: "#2975f4", pants: "#191a17", shoe: "#ff8348",
    ink: "#191a17", accent: "#0fbceb", armWidth: 13, legWidth: 15,
    torso: `
      <g stroke="none">
        <path fill="#2975f4" d="M-18 1v-31a19 19 0 0 1 38 0V1Z"/>
        <path fill="#0fbceb" d="M-18 1v-31A19 19 0 0 1 1-49V1Z"/>
        <path fill="#fffef9" d="M1-38a17 17 0 0 1 0 34Z"/>
        <path fill="#191a17" d="M1-4a17 17 0 0 1-17-17H1Z"/>
        <path fill="#ff8348" d="M1-38v17h-17Z"/>
        <circle cx="8" cy="-20" r="5" fill="#f7b526"/>
      </g>`,
    head: `
      <g stroke="none">
        <path fill="#f7b526" d="M-19-20v-4a19 19 0 1 1 38 0v8A16 16 0 0 1 3 0C-10 0-19-9-19-20Z"/>
        <path fill="#ff8348" d="M-6-42q-13 20 3 41-16-5-16-20Q-20-37-6-42Z"/>
        <circle cx="-17" cy="-16" r="6" fill="#ff8348"/>
        <circle cx="-17" cy="-16" r="2.5" fill="#191a17"/>
        <path fill="#191a17" d="M-13-13Q-1 3 17-11 13 0 3 0-11 0-13-13Z"/>
        <g data-face>
          <path fill="#191a17" d="M-10-23a5 4 0 0 1 10 0Zm17-1a4 3 0 0 1 8 0Z"/>
          <circle cx="-4" cy="-18" r="2.7" fill="#191a17"/>
          <circle cx="12" cy="-19" r="2.5" fill="#191a17"/>
          <path fill="#ff8348" d="m5-24 6 11H5Z"/>
          <path fill="#fffef9" d="M-3-11q8 10 16-1Z"/>
        </g>
      </g>`,
  },
  {
    name: "Headset",
    skin: "#f3bb91", sleeve: "#424548", pants: "#595d60", shoe: "#fffef9",
    ink: "#191a17", accent: "#0fbceb", armWidth: 15, legWidth: 17,
    torso: `
      <path fill="#2c2f2f" d="M-17-37q-9-11 1-14 19-5 33 1l3 5-3 9Z"/>
      <path fill="#424548" d="M-18-39c1-8 6-8 15-8l10 4 5-4q9 2 8 17L18-3q-1 5-16 5l-17-1q-4-1-4-10Z"/>
      <path fill="#2c2f2f" stroke="none" d="M-14-39q-1 13 5 15l4 19-13-2Z"/>
      <path fill="#595d60" d="M-9-48q12 1 15 8 2-8 9-7L8-35 6-33Z"/>
      <path stroke="#fffef9" stroke-width="1.6" d="m-3-39 2 14m13-15-1 11"/>
      <path stroke="#0fbceb" stroke-width="2.2" d="m-1-27 .4 3M11-30v3"/>
      <path fill="#2c2f2f" d="M-9-10q6-3 6-8h14q0 6 5 7v5L-9-5Z"/>
      <path stroke="#727677" stroke-width="1" d="M-14-4q16 2 30-1M-8-9l4-5m17 0 2 3"/>
      <path stroke="#0fbceb" stroke-width="2.4" d="M4-28v5m4-6v3l-3 3"/>`,
    head: `
      <path fill="#2c2f2f" d="M14-27q10-3 10 5v7q-1 6-8 5Z"/>
      <path fill="#f3bb91" d="M-21-22Q-21-44 0-44q20 0 20 21l1 8C22 4-16 6-20-11Z"/>
      <path fill="#cb7957" stroke="none" d="M-16-34q-3 15 6 24C-3-3 11-2 17-8 10 1-3 2-14-6l-6-9v-11Z"/>
      <path fill="#ffd8ae" stroke="none" d="M-8-29q-1-9 9-10 14-1 15 13-13-4-24-3Z"/>
      <path stroke="#fffef9" stroke-width="2.3" d="M5-36q4 1 6 4m2 3 .4.4"/>
      <path stroke-width="6" d="M-20-19q-5-28 19-28 20 0 22 22"/>
      <path stroke="#595d60" stroke-width="3" d="M-20-19q-5-28 19-28 20 0 22 22"/>
      <path stroke="#0fbceb" stroke-width="1.6" d="M-19-34q5-13 20-13"/>
      <path fill="#2c2f2f" d="M-19-28q6-2 8 6l1 7q1 8-7 8t-8-11q-1-8 6-10Z"/>
      <ellipse cx="-19" cy="-18" rx="6.5" ry="9" fill="#0fbceb"/>
      <path stroke="#fffef9" stroke-width="1.6" d="M-22-18q0-4 2-5"/>
      <path stroke="#2975f4" stroke-width="2.2" d="M-16-19q1 4-2 6"/>
      <g data-face>
        <path stroke-width="2.4" d="M-7-24q4-3 7-1m9 0q3-3 6-.5"/>
        <g fill="#191a17" stroke="none">
          <ellipse cx="-2.5" cy="-17" rx="4.1" ry="5.5"/>
          <ellipse cx="12" cy="-18" rx="3.8" ry="5.1"/>
          <path fill="#fffef9" d="M-5-19a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 0 0-3.2 0Zm15-1a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0Z"/>
          <path fill="#0fbceb" d="M-4-14q3 0 4-2-1 5-4 2Zm15-1q2 0 4-2-1 4-4 2Z"/>
        </g>
        <path stroke="#cb7957" stroke-width="1.5" d="M5-15q3 2-1 2m-13 2 1-1m1 2 1-1m21 0 1-1"/>
        <path fill="#fffef9" d="M0-9q5 2 10-1Q6-2 0-9Z"/>
        <path stroke="#99553b" stroke-width=".9" d="m-3-7 1 1m1 1 1 1m3 0 1 1m3-1 1 0"/>
      </g>`,
  },
];
