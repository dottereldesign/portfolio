// Offline wallpaper renderer. Coordinates are relative to the image height.
// Keep helpers local so the builder can send this function to a canvas page.
export function drawSound(ctx) {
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

  const horizon = Math.floor(h * .665);
  function sky(u, v) {
    const mist = layers(u * 2 + 7, v * 9 + 2, 6, .59);
    const cloud = clamp((mist - .1) * .69) * bell((v - .28) * 4);
    const sky = blend([37, 85, 111], [209, 231, 235], v * 1.73 + mist * .2);
    const dawn = bell((u - .28) * 1.45) * bell((v - .48) * 4.3);
    return blend(blend(sky, [252, 242, 237], cloud * .69), [255, 194, 151], dawn * .45);
  }

  // Receding headlands, with broken tree lines and mist near the shore.
  function headland(points, shade, fog, key, size) {
    for (let x = 0; x < w; x++) {
      const u = x / h;
      const line = profile(points, u) + size * (.021 * layers(u * 12, key, 7, .58) - random() * .011);
      for (let y = Math.max(0, Math.floor(h * line)); y < horizon; y++) {
        const v = y / h;
        const crags = layers(u * 21 + .9 * noise(u * 17, v * 9) - v * 6, v * 4 + key, 5, .56);
        const vapour = layers(u * 3, v * 29 + key);
        const rise = (horizon - y) / h;
        const haze = clamp(.65 * Math.exp(-rise * 13) + .15 * vapour + .15 * crags - random() * .13
          + .23 * bell((u - .83) * 3.4) + .12 * bell((v - .5 + .09 * u) * 34));
        put(x, y, ...blend(shade, fog, haze));
      }
    }
  }

  function water() {
    for (let y = horizon; y < h; y++) for (let x = 0; x < w; x++) {
      const u = x / h, d = (y - horizon) / h;
      const waves = layers(u * 8, 87 * Math.log(d + .2), 4, .54);
      const wave = Math.round(h * (.0015 + .09 * d) * waves);
      const sample = Math.min(horizon - 1, 2 * horizon - y - 1 + wave);
      const [r,g,b] = colour(x, sample);
      const reflection = [r * .66, g * .86 + 9, b * .8 + 6];
      put(x, y, ...blend(reflection, [4, 49, 61], .12 + d + waves * .075));
    }
  }

  for (let y = 0; y < horizon; y++) for (let x = 0; x < w; x++) put(x, y, ...sky(x / h, y / h));
  headland([0,.12,.8,.42,.93,.35,1.14,.49,1.39,.32,2,.2], [101,141,162], [199,216,219], 26, 1);
  headland([0,.22,.66,.51,1,.6,1.18,.52,1.46,.18,1.54,.24,1.74,.08,2,.19], [57,105,125], [153,194,201], 4, .87);
  headland([0,.05,.23,.16,.41,.35,.48,.41,.68,.5,.92,.65,1.2,.8,2,1], [35,83,100], [134,170,173], 25, .79);
  headland([0,1,1.03,.78,1.34,.58,1.61,.37,1.68,.22,2,.15], [15,50,65], [82,136,147], 7, .88);
  headland([0,.2,.12,.29,.26,.53,.41,.57,.67,.75,2,1], [8,35,42], [38,85,89], 8, .6);
  water();
  ctx.putImageData(image, 0, 0);
}
