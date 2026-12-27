// Portraits share chin and hip anchors. Only the group marked data-face
// tracks the gaze, leaving the ears and the silhouette fixed to the skull.
const ink = "#191a17";
const paper = "#fffef9";
const mark = `<path fill="${paper}" stroke="none" d="M0 0H5.7V6.5L3 9H0V6.5H2L2.7 5.8V2.6H0ZM7 0H10V6.5L7.3 9H5.8V6.8L7 5.7ZM11.2 0H14.2V6.5L11.5 9H10V6.8L11.2 5.7Z"/>`;

// Offset dot rows give the comic shadows a printed texture without SVG filters.
function dots(x, y, rows) {
  return rows.map((count, j) => Array.from({ length: count }, (_, i) =>
    `<circle cx="${x + i * 2.7 + (j % 2) * 1.35}" cy="${y + j * 2.1}" r=".78"/>`
  ).join("")).join("");
}

export const inkStyles = [
  {
    name: "Studio", ink, skin: "#e4a176", sleeve: "#35383a", pants: "#55595c", shoe: paper,
    accent: "#f7b526", armWidth: 12, legWidth: 15,
    torso: `
      <path fill="#35383a" d="M-18-38Q-18-44-7-47L-5-49H7L10-47Q20-44 19-36L17-16L18-3Q9 4-16 0L-15-15Z"/>
      <path fill="#242629" stroke="none" d="M-17-38L-9-32L-8-15L-1-8L-8-10L-1-5L16-7V-4Q6 2-15-1L-14-14Z"/>
      <path fill="none" stroke="#595d60" stroke-width="1" d="M-16-40Q-11-44-7-44M12-44Q17-42 18-38M-6-4Q7-2 16-6"/>
      <path fill="#242629" d="M-8-47L-6-49H8L11-47C12-39-6-37-8-47Z"/>
      <path stroke="#f7b526" stroke-width="1.3" d="M-5-46Q2-40 9-46"/>
      <g transform="translate(-3.5 -34) skewY(-5) scale(1.08 1.15)">${mark}</g>`,
    head: `
      <path fill="#e4a176" d="M-17-23C-18-35-11-44 0-44C12-44 18-36 18-25V-21Q22-23 20-16Q20-13 17-13C16-5 10 0 4 0Q-8 0-14-12C-20-11-23-23-17-23Z"/>
      <path fill="#bd7451" stroke="none" d="M-9-39Q-15-28-10-16Q-5-4 9-5L5-1Q-8-1-13-13C-19-12-21-24-16-21L-14-18Q-17-32-9-39Z"/>
      <path fill="#f8c598" stroke="none" d="M-10-30C-7-43 9-44 14-32Q6-36-10-30ZM-7-15Q-5-19 1-16L-1-13Q-4-12-7-15Z"/>
      <path stroke="#ffe2bb" stroke-width="1.5" d="M-5-38Q-2-40 2-40"/>
      <path stroke="#844c39" stroke-width="1.15" d="M-17-18Q-17-20-15-17M-15-17V-15"/>
      <path fill="#583a32" opacity=".43" stroke="none" d="M-13-17L-10-14Q-7-8-1-9Q4-12 11-10L16-14C16-7 11-1 5-1C-5-1-12-8-13-17Z"/>
      <path stroke="#684334" stroke-width="1.15" d="M-7-8l.4.6M-5-6l.5.8M-2-4l.3.5M12-6l-.4.5"/>
      <g data-face>
        <path stroke-width="2.6" d="M-8-24Q-4-27 1-24M9-24Q12-26 15-24"/>
        <g fill="${ink}" stroke="none">
          <ellipse cx="-2.4" cy="-19.6" rx="1.9" ry="2.6"/>
          <ellipse cx="12.4" cy="-19.6" rx="1.6" ry="2.4"/>
        </g>
        <path stroke="${paper}" stroke-width="1.1" d="M-2-20.5h.2M12.8-20.5h.2"/>
        <path d="M6-20L8-15Q7-13 4-14" stroke="#854830" stroke-width="1.4"/>
        <path d="M-1-10Q2-12 5-11Q8-12 11-10" stroke="#6b4232" stroke-width="1.7"/>
        <path fill="${paper}" d="M0-9Q6-7 11-10Q6-3 0-9Z" stroke-width="1.1"/>
        <path stroke="#684334" stroke-width="1.15" d="M4-3.8h2"/>
      </g>`,
  },
  {
    name: "Graphite", ink, skin: paper, sleeve: paper, pants: "#353638", shoe: "#727677",
    accent: "#c5c5c3", armWidth: 10, legWidth: 13,
    torso: `
      <g stroke-width="1.25">
        <path fill="${paper}" d="M-18-40L-7-47L-6-49H8L10-47L19-42L16-28V-13L18-3L10 1L-6 2L-16-1L-14-10Z"/>
        <path fill="#d5d5d2" stroke="none" d="M-17-39L-9-36L-11-24L-5-11L-11-12L-7-5L8-6L-5 1L-15-2L-13-12Z"/>
        <path d="M-9-45L-4-33L4-40L10-35L11-46M3-39L5-1M-10-29L-1-28L-1-21L-5-19L-10-22ZM-15-14L-8-10M12-8L16-12M-13-6L-10-4"/>
        <path fill="${ink}" d="M-6-49L4-40L8-49ZM-8-29v-4h1v4Z"/>
        <path stroke-width="2" d="M6.5-31h.1M7-21h.1M7.5-11h.1"/>
      </g>`,
    head: `
      <path fill="${paper}" d="M-15-21C-18-35-12-45 0-45C12-45 16-37 16-29L15-22L16-17L14-8Q11 1 4 0C0 0-11-5-13-13C-18-10-23-26-15-21Z"/>
      <path fill="#d5d5d2" stroke="none" d="M-5-43C-12-36-12-29-11-21L-7-17L-11-18L-9-13Q-4-5 1-4L3-1L-2-3Q-10-7-13-15C-15-9-22-23-15-20L-13-18Q-17-36-5-43Z"/>
      <path stroke-width="1" d="M-16-18Q-15-19-14-16M-9-35l-2 5M-8-31l-2 4M-10-11l2 2M-10-14l3 3M-6-9l2 2M-3-6l1 1"/>
      <g data-face>
        <path stroke-width="2.2" d="M-7-24Q-3-27 1-24M8-24Q10-26 13-25"/>
        <path stroke-width="1.1" d="M-7-20Q-3-23 1-20M8-20Q10-22 13-21M5-22L9-14H5M-6-16L-4-15M6-4H8"/>
        <path stroke-width="2.7" d="M-2-20v1.5M11-20v1.5"/>
        <path d="M1-11Q4-12 7-11L10-11M-1-10Q5-5 11-9" stroke-width="1.45"/>
      </g>`,
  },
  {
    name: "Vinyl", ink, skin: "#edb184", sleeve: "#8bd4ed", pants: paper, shoe: "#292733",
    accent: "#792645", armWidth: 15, legWidth: 18,
    torso: `
      <path fill="#812b49" stroke-width="2" d="M-19-39Q-17-45-6-49H7Q20-46 20-38C18-27 16-18 18-6Q20 3 2 2Q-16 3-17-4Q-14-17-19-39Z"/>
      <path fill="#561f35" stroke="none" d="M-17-37L-7-36L-8-17Q-10-6 4-6Q11-6 17-10Q19 1 3 1Q-18 2-16-5Q-13-22-17-37Z"/>
      <path fill="#8bd4ed" d="M-19-36Q-21-45-7-48L-5-44Q-13-44-15-35ZM9-44L10-47Q21-45 20-36L17-36Q17-42 9-44Z"/>
      <path d="M-7-48Q2-39 10-47M-16-5Q0 2 17-6" stroke="#8bd4ed" stroke-width="2"/>
      <path d="M-6-33L-1-36V-22M5-33L10-36V-22" stroke="${paper}" stroke-width="4.2" stroke-linejoin="miter"/>
      <path fill="#8bd4ed" stroke="none" d="M-2-16Q4-15 10-17Q8-10 5-10Q0-10-2-16Z"/>
      <path d="M2-14l5 2m-5 0 5-2" stroke="${ink}" stroke-width="1"/>`,
    head: `
      <path fill="#edb184" stroke-width="2.2" d="M-20-19C-23-34-16-44 0-44Q22-44 20-21Q25-21 22-14L20-13Q18 0 2 0C-10 0-17-4-19-11C-25-10-26-20-20-19Z"/>
      <path fill="#ca815a" stroke="none" d="M-16-33Q-19-12-7-8Q7-2 17-10Q13-1 2-1C-10-1-17-6-18-13Q-21-27-16-33Z"/>
      <path fill="#ffd5ac" stroke="none" d="M-12-28Q-9-41 2-41Q14-41 17-29Q6-34-12-28Z"/>
      <path stroke="#fff8e8" stroke-width="2.8" d="M-10-34Q-7-38-3-38M1-38H2"/>
      <g data-face>
        <path stroke-width="2.4" d="M-10-23Q-6-26-2-24M10-24Q12-26 15-24"/>
        <g fill="${ink}" stroke="none">
          <ellipse cx="-5.6" cy="-16.2" rx="3.9" ry="5.5"/>
          <ellipse cx="12.9" cy="-16.6" rx="3.25" ry="5.1"/>
        </g>
        <path stroke="${paper}" stroke-width="2.3" d="M-6.6-18.5h.5M12-18.8h.3"/>
        <path stroke="#d47a61" stroke-width="2" d="M-13-11h3M14-11h1"/>
        <path d="M1-10Q4-6 8-10" stroke-width="1.8"/>
      </g>`,
  },
  {
    name: "Facets", ink, skin: "#d88c63", sleeve: "#2975f4", pants: "#292e43", shoe: "#e2e1de",
    accent: "#0fbceb", armWidth: 11, legWidth: 14,
    torso: `
      <path fill="#2975f4" d="M-19-40L-7-49H9L19-42L14-19L17-3L8 2L-16 0L-14-17Z"/>
      <g stroke="none">
        <path fill="#224ca4" d="M-18-40L-6-32L-14-18L-15-1L7 1L-2-10L-6-32L4-40L-7-48Z"/>
        <path fill="#102e67" d="M-15-1L-14-17L-2-10ZM-7-48L4-39L10-48Z"/>
        <path fill="#0fbceb" d="M4-40L17-42L15-34L-9-12L-6-23L7-34Z"/>
        <path fill="${paper}" d="M9-27L14-31L13-25L-3-12L-1-18Z"/>
        <path fill="#1855bc" d="M-2-10L7 1L16-4L14-19Z"/>
      </g>`,
    head: `
      <path fill="#d88c63" d="M-18-21L-17-34L-9-42L1-45L10-43L17-35L18-24L16-19L17-12L12-3L6 0L-2-1L-12-10L-14-15L-18-14L-21-18L-21-23Z"/>
      <g stroke="none">
        <path fill="#f9c58e" d="M-9-41L1-44L10-42L16-35L4-29L-9-30Z"/>
        <path fill="#ffe2b3" d="M-9-41L1-44L-4-37L-9-30Z"/>
        <path fill="#a25240" d="M-16-34L-9-41L-9-30L-13-18L-17-22Z"/>
        <path fill="#843c31" d="M-13-18L-9-30L-6-15L-10-10Z"/>
        <path fill="#eaa16b" d="M4-29L16-35L17-25L6-22L-9-30Z"/>
        <path fill="#ffbe85" d="M-6-15L3-17L6-12L1-9Z"/>
        <path fill="#6d443b" d="M-11-12L1-9L6-12L12-9L16-13L12-4L6-1L-2-2Z"/>
        <path fill="#352a2e" d="M-2-2L1-9L6-1Z"/>
      </g>
      <g data-face>
        <path fill="${ink}" stroke="none" d="M-9-23L-4-26L1-24L2-22L-4-23ZM9-23L12-26L15-24L10-22ZM-5-20H.5L-1-17H-4ZM10-20H14L13-17H11Z"/>
        <path fill="#9f4936" stroke="none" d="M5-22L9-14L4-13Z"/>
        <path d="M0-9L6-8L11-10" stroke="${paper}" stroke-width="1.45"/>
      </g>`,
  },
  {
    name: "Newsprint", ink, skin: "#ffd681", sleeve: "#ff8348", pants: "#2c2f2f", shoe: "#2975f4",
    accent: "#f7b526", armWidth: 14, legWidth: 16,
    torso: `
      <path fill="#ff8348" stroke-width="2.25" d="M-18-41L-6-49H7L19-42L16-25Q20-12 16-5L17 0Q3 3-17 0L-16-6L-19-9L-15-27Z"/>
      <path fill="${ink}" stroke="none" d="M-17-39L-5-36L-11-29L-6-22L-13-24L-8-13L-15-7L-16-15L-14-28ZM-15-6Q5-3 16-7L16-1Q1 2-16-1Z"/>
      <g fill="${ink}" stroke="none">${dots(-6, -25, [2, 4, 5, 5, 4, 3])}</g>
      <path fill="#f7b526" d="M-16-40Q-25-51-8-51L5-43L13-50Q26-49 18-39L6-34Z"/>
      <path d="M-2-38L-1-28M10-38L11-31" stroke-width="2.4"/>
      <path fill="${paper}" d="M-8-14L-5-18L11-19L15-14L13-8L-7-8Z"/>
      <path fill="#2975f4" stroke-width="1.15" d="M5-28L12-28L6-21L10-21L0-12L3-19L-1-19Z"/>`,
    head: `
      <path fill="#ffd681" stroke-width="2.4" d="M-17-23C-20-36-10-44 1-44C15-44 19-34 17-23L16-19L18-14L15-11Q14-1 5 0L-3-1L-13-11L-15-15C-22-12-23-26-17-23Z"/>
      <path fill="#ff8348" stroke="none" d="M-3-42Q-13-35-11-24L-5-17L-12-18L-6-11L2-8L5-2L-3-2L-13-13L-15-19Q-19-38-3-42Z"/>
      <g fill="${ink}" stroke="none">
        <path d="M-16-28Q-15-39-6-40Q-13-35-12-30L-9-28L-14-28L-15-23ZM-13-15L-7-10L-2-9L-2-5L9-2L4-1L-2-2Z"/>
        ${dots(-11, -33, [3, 4, 3, 3])}
        ${dots(-10, -15, [3, 3, 2])}
      </g>
      <path stroke="${paper}" stroke-width="2.4" d="M4-40Q11-39 13-34"/>
      <g data-face>
        <path stroke-width="2.2" d="M-7-25Q-4-28 1-25M10-25L14-26"/>
        <path fill="${ink}" d="M-13-23L16-24L14-17L11-16L8-17L5-21L3-17Q-6-12-9-21L-13-22Z"/>
        <path stroke="${paper}" stroke-width="1.6" d="M-3-21L-5-18M0-21L-2-18M13-22L11-19"/>
        <path d="M6-17L9-14L6-13" stroke-width="1.4"/>
        <path fill="${paper}" d="M-1-10L11-11Q6-3-1-10Z"/>
      </g>`,
  },
];
