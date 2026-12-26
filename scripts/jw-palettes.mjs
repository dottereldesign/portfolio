// Flat enamel colours across the five objects. The case and its shadow
// are paired, then a trim, a feature colour and a small contrasting detail.
const colours = [
  // Name       Ink        Paper      Shell      Side       Trim       Accent     Pop        Dark
  ["Studio",   "#342337", "#fff9ec", "#ffe9de", "#d1a9af", "#13a6d5", "#f74a23", "#ffc437", "#563a50"],
  ["Arcade",   "#261e3b", "#fff5df", "#10abd1", "#087798", "#ff503b", "#ffe143", "#74f1d3", "#403459"],
  ["Matcha",   "#293735", "#fff6de", "#adcbb0", "#699689", "#de995e", "#f47940", "#ffda68", "#315953"],
  ["Jelly",    "#342956", "#fff6ff", "#c7afff", "#8974dc", "#64e5dc", "#ff74a9", "#fff389", "#59418e"],
  ["Lunar",    "#222945", "#fffef4", "#e3f1ff", "#99b1d3", "#1ea6da", "#ff672a", "#83fafa", "#35456b"],
  ["Sunset",   "#522a32", "#fff0cf", "#ffac43", "#da6742", "#ed4730", "#ffe583", "#4fbdb4", "#783949"],
  ["Hi-Fi",    "#352331", "#fff4d6", "#eac9a5", "#b48070", "#228e90", "#a32b4c", "#ffac37", "#58324a"],
  ["Rally",    "#1d2141", "#f5faff", "#3264e6", "#263fa0", "#ecff54", "#ff663d", "#80deff", "#31355c"],
  ["Candy",    "#482945", "#fffbea", "#ffbfd6", "#e284aa", "#51d6bd", "#f84976", "#ffdd6a", "#784e84"],
  ["Noir",     "#201c2b", "#fff5dd", "#625f72", "#39384a", "#ffa524", "#ff6443", "#76e7e1", "#302a3b"],
];

export const palettes = colours.map(([name, ink, paper, shell, side, trim, accent, pop, dark], i) => ({
  id: i + 1, name, ink, paper, shell, side, trim, accent, pop, dark,
}));
