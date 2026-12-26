// Offline wallpaper renderer. Coordinates are relative to the image height.
// Keep helpers local so the builder can send this function to a canvas page.
export function drawLandscape(ctx, id) {
  const { width: w, height: h } = ctx.canvas;
  const image = ctx.createImageData(w, h);
  const pixels = image.data;
  let seed = 1729;
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  const field = Float32Array.from({ length: 65536 }, () => 2 * random() - 1);
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = t => Math.max(0, Math.min(1, t));
  const smooth = t => t * t * (3 - 2 * t);
  const blend = (a, b, t) => a.map((c, i) => mix(c, b[i], clamp(t)));
  const bell = x => Math.exp(-x * x);
  const colour = (x, y) => pixels.subarray(4 * (y * w + x), 4 * (y * w + x) + 3);
  function put(x, y, r, g, b) {
    const i = (y * w + x) * 4;
    pixels[i] = r;
    pixels[i + 1] = g;
    pixels[i + 2] = b;
    pixels[i + 3] = 255;
  }

  // A seeded, continuous field for clouds, erosion and surface ripples.
  function noise(x, y) {
    const i = Math.floor(x), j = Math.floor(y);
    const ax = smooth(x - i), ay = smooth(y - j);
    const n = i + 257 * j;
    return mix(mix(field[n & 65535], field[(n + 1) & 65535], ax),
      mix(field[(n + 257) & 65535], field[(n + 258) & 65535], ax), ay);
  }
  function layers(x, y, n = 5, falloff = .52) {
    let a = 1, value = 0;
    for (let i = 0; i < n; i++) {
      value += a * noise(x, y);
      [x, y] = [1.83 * x - .92 * y + 5, .92 * x + 1.83 * y - 17];
      a *= falloff;
    }
    return value;
  }
  function profile(points, x) {
    let i = 2;
    while (i < points.length - 2 && x > points[i]) i += 2;
    return mix(points[i - 1], points[i + 1], clamp((x - points[i - 2]) / (points[i] - points[i - 2])));
  }

  const night = id === "aurora";
  const alpine = id === "alpine";
  const horizon = Math.floor(h * (night ? .83 : .665));
  function sky(u, v) {
    if (night) {
      const dust = layers(u * 6 + 9, v * 7, 7, .68);
      const band = bell((u + v * .62 - .76 + .09 * dust) * 5);
      const stars = (random() ** 160) * (1 + 5 * band) * (1 - v);
      const haze = .6 * band * (.8 + dust * .28) + .65 * v ** 2 + stars;
      return [4 + 46 * haze, 10 + 68 * haze + 53 * v ** 2, 31 + 113 * haze + 48 * v ** 2];
    }
    const mist = layers(u * 2 + 7, v * 9 + 2, 6, .59);
    const cloud = clamp((mist - .1) * .69) * bell((v - .28) * 4);
    const sky = alpine
      ? blend([32, 81, 143], [229, 229, 235], v * 1.64)
      : blend([37, 85, 111], [209, 231, 235], v * 1.73 + mist * .2);
    const dawn = bell((u - .28) * 1.45) * bell((v - .48) * 4.3);
    return blend(blend(sky, [252, 242, 237], cloud * .69), [255, 194, 151], dawn * (alpine ? .95 : .45));
  }

  // Project successive depth slices of a folded ridge. The surface normal
  // controls both the low-angle sunlight and where loose snow can settle.
  function mountain(points, key, haze, grain, snowLine) {
    let prev = new Float32Array(w), row = new Float32Array(w);
    for (let z = 0; z < h * .66; z++) {
      const d = z / h;
      for (let x = 0; x < w; x++) {
        const u = x / h;
        const a = u - d * .56 + d * .27 * noise(u * 3 + key, d * 3);
        const b = a + .025 * layers(a * 8, d * 4 + key, 4);
        const rock = layers(b * 15, d * 6 + key, 7, .56);
        const gullies = Math.abs(layers(b * 8 + 6, d * 3 + key, 5, .55));
        row[x] = h * (profile(points, a) + 1.29 * d + grain * (rock * .033 + gullies * .052));
      }
      let shadow = h;
      for (let x = 0; x < w; x++) {
        const y = Math.floor(row[x]);
        shadow = Math.min(row[x], shadow + .53);
        if (!z || y >= h) continue;
        const dx = (row[Math.min(w - 1, x + 1)] - row[Math.max(0, x - 1)]) / 2;
        const dz = row[x] - prev[x];
        const normal = Math.hypot(dx, dz, 1);
        const facing = clamp((.48 - dx) / normal);
        const sun = facing * Math.exp((shadow - row[x]) * .5) * clamp((.57 - y / h) * 4);
        const slope = 1 / normal;
        const snow = clamp((slope - .28 + (snowLine - y / h) * .85 + random() * .15) * 4.5);
        const dim = clamp(.55 - dx / normal * .4 + random() * .22);
        const rock = blend([14, 29, 61], [80, 110, 153], dim);
        const ice = blend([40, 75, 141], [147, 191, 222], dim);
        let c = blend(rock, ice, snow);
        c = blend(c, [255, 215, 180], sun * (1 + .4 * snow));
        c = blend(c, [168, 197, 228], haze + .33 * bell((y / h - .67) * 8));
        for (let j = Math.max(0, Math.min(y, Math.floor(prev[x]))); j <= y; j++) put(x, j, ...c);
      }
      [prev, row] = [row, prev];
    }
  }

  // Receding headlands, with broken tree lines and mist near the shore.
  function headland(points, base, shade, fog, key, size) {
    for (let x = 0; x < w; x++) {
      const u = x / h;
      const line = profile(points, u) + size * (.021 * layers(u * 12, key, 7, .58) - random() * .011);
      for (let y = Math.max(0, Math.floor(h * line)); y < base; y++) {
        const v = y / h;
        const crags = layers(u * 21 + .9 * noise(u * 17, v * 9) - v * 6, v * 4 + key, 5, .56);
        const vapour = layers(u * 3, v * 29 + key);
        const rise = (base - y) / h;
        const haze = clamp(.65 * Math.exp(-rise * 13) + .15 * vapour + .15 * crags - random() * .13
          + .23 * bell((u - .83) * 3.4) + .12 * bell((v - .5 + .09 * u) * 34));
        put(x, y, ...blend(shade, fog, haze));
      }
    }
  }

  function curtains() {
    const radiance = new Float32Array(w * h);
    for (let k = 0; k < 2; k++) {
      for (let i = -2 * w; i < 6 * w; i++) {
        const u = i / (4 * h);
        const fold = .22 * Math.sin(7 * u + 3 * k) + .16 * layers(3 * u, 9 + k, 4);
        const x = u + fold * .42;
        const end = .42 + .21 * k + .12 * Math.sin(u * 5 + k) + .5 * fold;
        const length = .23 + .26 * noise(u * 6, k) ** 2;
        const strength = (.28 + .72 * noise(5 * u + .4, 20 + k) ** 2)
          * (.7 + .36 * layers(u * 34, 20 + k, 4)) * (k ? .44 : 1);
        for (let y = 0; y < end * h + 14; y++) {
          const d = end - y / h;
          const column = Math.floor((x + d * (.12 + (1 - x) * .45)) * h);
          if (column < 0 || column >= w) continue;
          const intensity = d > 0 ? bell(d / length) * .71 + .29 * bell(d * 23) : bell(d * 68);
          radiance[y * w + column] += strength * intensity * .25;
        }
      }
    }
    const spread = Math.max(1, Math.round(h / 29));
    for (let y = 0; y < horizon; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let halo = 0;
      for (let j = -spread; j <= spread; j++) {
        const source = i + Math.max(-x, Math.min(w - x - 1, j));
        halo += radiance[source] * (1 - Math.abs(j / spread));
      }
      const core = radiance[x ? i - 1 : i] + 2 * radiance[i] + radiance[x < w - 1 ? i + 1 : i];
      const glow = 1 - Math.exp(-.22 * core - 1.25 * halo / spread);
      const [r, g, b] = colour(x, y);
      put(x, y, r + 36 * glow, g + 195 * glow, b + 115 * glow);
    }
  }

  function water() {
    for (let y = horizon; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / h, d = (y - horizon) / h;
      const waves = layers(u * 8, 87 * Math.log(d + .2), 4, .54);
      const wave = Math.round(h * (.0015 + .09 * d) * waves);
      const sample = Math.min(horizon - 1, 2 * horizon - y - 1 + wave);
      const [r,g,b] = colour(x, sample);
      const reflection = night ? [r * .65, g * .58, b * .72] : [r * .66, g * .86 + 9, b * .8 + 6];
      const depth = night ? [1, 8, 24] : [4, 49, 61];
      put(x, y, ...blend(reflection, depth, .12 + d + waves * .075));
    }
  }

  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) put(x, y, ...sky(x / h, y / h));
  if (alpine) {
    mountain([0,.42,.21,.39,.43,.50,.69,.31,.83,.41,1.1,.33,1.54,.45,1.8,.28,2,.32], 34, .63, .87, .58);
    mountain([0,.47,.21,.32,.28,.38,.41,.33,.54,.51,.65,.48,.89,.61,1.03,.53,1.18,.41,1.24,.42,1.46,.16,1.51,.24,1.56,.22,1.72,.42,1.9,.35,2,.46], 18, .09, 1, .53);
    headland([0,.53,.38,.72,.56,.75,1,.89,1.21,.77,1.6,.64,2,.55], h, [28,56,94], [73,118,164], 3, .8);
    headland([0,.73,.51,.82,.88,1,1.19,.98,1.7,.85,2,.69], h, [12,32,56], [22,56,82], 9, .6);
  } else if (night) {
    curtains();
    headland([0,.68,.19,.56,.42,.71,.48,.69,.66,.78,1.25,.76,1.5,.6,1.64,.65,1.81,.52,2,.66], horizon, [14,28,53], [57,91,113], 3, .92);
    headland([0,.61,.54,.78,.75,.79,.89,.87,1.2,.87,1.69,.71,2,.69], horizon, [3,12,28], [12,21,37], 9, .75);
    water();
  } else {
    headland([0,.12,.8,.42,.93,.35,1.14,.49,1.39,.32,2,.2], horizon, [101,141,162], [199,216,219], 26, 1);
    headland([0,.22,.66,.51,1,.6,1.18,.52,1.46,.18,1.54,.24,1.74,.08,2,.19], horizon, [57,105,125], [153,194,201], 4, .87);
    headland([0,.05,.23,.16,.41,.35,.48,.41,.68,.5,.92,.65,1.2,.8,2,1], horizon, [35,83,100], [134,170,173], 25, .79);
    headland([0,1,1.03,.78,1.34,.58,1.61,.37,1.68,.22,2,.15], horizon, [15,50,65], [82,136,147], 7, .88);
    headland([0,.2,.12,.29,.26,.53,.41,.57,.67,.75,2,1], horizon, [8,35,42], [38,85,89], 8, .6);
    water();
  }
  ctx.putImageData(image, 0, 0);
}
