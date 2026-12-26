// Use a small tonal range per finish. Pop is reserved for a status light.
const colours = [
  // Name       Ink        Paper      Shell      Side       Trim       Accent     Pop        Dark
  ["Form",    "#292b2b", "#fffef9", "#eeeee9", "#c0c1be", "#a1a6a6", "#676e70", "#9fcbba", "#43474a"],
  ["Slate",   "#1f262d", "#eaf0f3", "#7f909e", "#556676", "#aab7bf", "#586b79", "#9fcbd5", "#384655"],
  ["Linen",   "#413c35", "#fffbf3", "#e1d7c5", "#b5a894", "#998776", "#89745c", "#f0e2bf", "#5e584e"],
  ["Alloy",   "#2c2d30", "#fbfcff", "#d8dde3", "#989fa7", "#b7bdc6", "#6a7582", "#e3ecec", "#45494e"],
  ["Moss",    "#29362f", "#f5f5ed", "#b1bfae", "#7e9387", "#cbd2c2", "#556b5c", "#dfe6c0", "#394d44"],
  ["Carbon",  "#202226", "#d6dade", "#62666b", "#43474c", "#7d8389", "#979da1", "#98c8ba", "#34373c"],
  ["Oak",     "#362f29", "#fcf6ec", "#d6b08b", "#ac8161", "#e4ccb1", "#805d42", "#f9efda", "#4b423b"],
  ["Mist",    "#314045", "#f6fdff", "#d7e8ea", "#9db6bc", "#b3d0d2", "#688991", "#f5ffff", "#485f65"],
  ["Clay",    "#413632", "#fcf6f1", "#cfb4a8", "#997f77", "#e5d5cb", "#8d695e", "#fde8d3", "#614d48"],
  ["Ink",     "#141718", "#fffef9", "#f7f6f1", "#bcbebb", "#444748", "#222425", "#cbd7d5", "#252728"],
];

export const palettes = colours.map(([name, ink, paper, shell, side, trim, accent, pop, dark], i) => ({
  id: i + 1, name, ink, paper, shell, side, trim, accent, pop, dark,
}));
