// Render off-line in the browser at build time. Keep the optical model
// inside the function so the builder can serialize it without dependencies.
export function drawGlass(ctx, id) {
  const sx = ctx.canvas.width / 900, sy = ctx.canvas.height / 450;
  // Extra working space lets the edges of the slabs refract scenery
  // outside the crop instead of stretching the outermost row of pixels.
  const padX = id === "prism" ? Math.ceil(104 * sx) : 0;
  const padY = id === "prism" ? Math.ceil(96 * sy) : 0;
  const width = ctx.canvas.width + 2 * padX, height = ctx.canvas.height + 2 * padY;
  const image = ctx.createImageData(width, height);
  const pixels = image.data;
  const { abs, cos, exp, hypot, max, min, sin } = Math;
  const gauss = x => exp(-x * x);
  const saturate = v => min(1, max(0, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const draw = (paint) => {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const index = (y * width + x) * 4;
        paint((x + .5 - padX) / sx, (y + .5 - padY) / sy, index);
        pixels[index + 3] = 255;
      }
    }
  };

  if (id === "eclipse") {
    // An eclipsed orb. The brightest part of the corona sits on the
    // upper-right limb, clear of the account portrait.
    draw((x, y, i) => {
      const u = x - 466, v = y - 399;
      const d = hypot(u, v) - 350;
      const sun = hypot(u - 257, v + 238);
      const dusk = gauss(sun / 249);
      const halo = exp(-sun / 44);
      const blue = gauss((x - 83) / 222) * gauss((y - 318) / 208);
      const sky = gauss(max(d, 0) / 146);
      const edge = exp(-abs(d) / 3.6);
      const rim = gauss(d / 1.05);
      const light = gauss((d - 9) / 29) * dusk;
      const inside = saturate(.5 - d);
      const groove = .5 + .5 * cos(.38 * d);
      const rings = gauss((d + 66) / 86) * (.14 + .86 * groove ** 5);
      const bounce = gauss((d + 54) / 174) * blue;
      const glow = halo * exp(-abs(d) / 26);
      pixels[i] = mix(7 + 44*sky + 16*blue + 167*dusk + 47*light, 4 + 20*bounce + 68*rings*dusk + 30*halo, inside)
        + 294*glow + (47*edge + 215*rim) * (.2 + dusk + .36*blue);
      pixels[i + 1] = mix(16 + 33*sky + 80*blue + 65*dusk + 26*light, 12 + 45*bounce + 29*rings*dusk + 12*halo, inside)
        + 217*glow + (36*edge + 155*rim) * (.24 + dusk + .72*blue);
      pixels[i + 2] = mix(38 + 36*sky + 122*blue + 20*dusk + 9*light, 28 + 89*bounce + 14*rings*dusk + 28*rings*blue, inside)
        + 165*glow + (29*edge + 92*rim) * (.38 + dusk + 1.4*blue);
    });
  } else {
    // Polished glass lit by two large softboxes. Each slab samples the
    // previous layer, bending the view along the rounded edge normal.
    draw((x, y, i) => {
      const azure = gauss((x - 75) / 163) * gauss((y - 320) / 130);
      const lilac = gauss((x - 747) / 239) * gauss((y - 469) / 238);
      const ice = gauss((x - 882) / 133) * gauss(y / 324);
      pixels[i] = 4 + 66*azure + 184*lilac + 98*ice;
      pixels[i + 1] = 13 + 214*azure + 108*lilac + 183*ice;
      pixels[i + 2] = 36 + 219*azure + 211*lilac + 215*ice;
    });

    function slab(cx, cy, w, h, angle, radius) {
      const under = pixels.slice();
      const c = cos(angle), s = sin(angle);
      draw((x, y, i) => {
        const u = c * (x-cx) + s * (y-cy);
        const v = c * (y-cy) - s * (x-cx);
        const a = abs(u) - w/2 + radius, b = abs(v) - h/2 + radius;
        const arc = hypot(max(a, 0), max(b, 0));
        const d = arc + min(max(a, b), 0) - radius;
        if (d > 25) return;
        const nx = Math.sign(u) * (arc ? max(a, 0) / arc : Number(a > b));
        const ny = Math.sign(v) * (arc ? max(b, 0) / arc : Number(a <= b));
        const wall = 16 - 6*nx + 5*ny;
        const di = d - wall;
        const xNormal = nx*c - ny*s, yNormal = nx*s + ny*c;
        const shoulder = gauss(d / 6);
        const bend = 34*shoulder + (d > 0 ? 36 * sin(Math.PI*d/wall) : 0);
        const rim = gauss(d / 1.25) + .65 * gauss(di / 1.3);
        const light = .1 + .87*gauss((v + .72*u + 36) / 157) + .8*gauss((v + .2*u + 335) / 123);
        const face = gauss((u + w*.37 + v*.11) / 66);
        const shine = gauss((u - w*.39 + v*.17) / 129) * gauss((v+193)/330);
        const caustic = gauss((di + wall*.34) / 2.7);
        const fresnel = .24 + .76*abs(xNormal - yNormal*.8);
        const side = saturate(d + .5);
        const coverage = saturate(.5 - di);
        for (let ch = 0; ch < 3; ch++) {
          const shift = (1 + (ch - 1)*.063) * bend;
          const tx = min(width-1, max(0, padX + Math.floor((x + 19 - shift*xNormal)*sx)));
          const ty = min(height-1, max(0, padY + Math.floor((y - 17 - shift*yNormal)*sy)));
          const refracted = under[(ty*width + tx)*4 + ch];
          const colour = [3, 12, 62][ch] + face * [17, 92, 148][ch] + shine * [155, 97, 190][ch];
          const gloss = .44 + .28 * face + .12 * side;
          const body = mix(refracted, colour, gloss) * (1 - side*.37);
          const phase = gauss((d - .5 - ch*1.7) / 3.4);
          const reflection = [142, 225, 320][ch] * light * (rim*fresnel + .45*phase + .15*shoulder + .48*caustic);
          pixels[i+ch] = mix(pixels[i+ch], body + reflection, coverage);
        }
      });
    }
    slab(248, 12, 308, 592, .7, 92);
    slab(721, 317, 295, 774, .49, 73);
    slab(354, 325, 367, 824, .49, 85);
    slab(94, -74, 285, 738, .49, 92);
    slab(826, 465, 295, 705, .49, 82);
  }
  ctx.putImageData(image, -padX, -padY);
}
