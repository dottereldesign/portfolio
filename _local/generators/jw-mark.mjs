import { build } from "esbuild";
import { chromium } from "playwright";

// SVGLoader uses the browser DOM. Only the projected paths go into the desk SVG.
export async function projectMark(source, palette) {
  const bundle = await build({
    stdin: {
      contents: `
        import * as THREE from "three";
        import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
        Object.assign(window, { THREE, SVGLoader });
      `,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
  });

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    return await page.evaluate(buildMark, { source, palette });
  } finally {
    await browser.close();
  }
}

function buildMark({ source, palette }) {
  const { THREE, SVGLoader } = window;
  const { paths } = new SVGLoader().parse(source);
  const depth = 76;
  const curveSegments = 6;
  // The SVG's Y axis points down. Turn the artwork 45 degrees in its plane,
  // then tilt for equal foreshortening of all axes and 30° diagonals.
  const tilt = new THREE.Matrix4().makeRotationX(Math.acos(-1 / Math.sqrt(3)))
    .multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 4));
  const strokes = paths.filter(path => path.userData.style.fill !== "none")
    .map(path => SVGLoader.createShapes(path)[0])
    .sort((a, b) => a.getPoint(0).x - b.getPoint(0).x);
  if (strokes.length !== 3) throw new Error("Expected three filled contours in the JW logo.");

  const layers = [];
  const bounds = new THREE.Box3();
  for (const [index, shape] of strokes.entries()) {
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, curveSegments, bevelEnabled: false });
    geometry.applyMatrix4(tilt);
    geometry.computeBoundingBox();
    bounds.union(geometry.boundingBox);

    const points = shape.getPoints(curveSegments);
    if (points.at(-1).equals(points[0])) points.pop();
    if (!THREE.ShapeUtils.isClockWise(points)) points.reverse();
    const cap = points.map(p => new THREE.Vector3(p.x, p.y, 0).applyMatrix4(tilt));
    layers.unshift(drawStroke(cap, index));
  }

  // Each visible wall runs left to right in projection. Join its facets so
  // only the silhouette and the top lip receive an ink outline.
  function drawStroke(cap, index) {
    const left = cap.reduce((a, b) => a.x < b.x ? a : b);
    const start = cap.indexOf(left);
    const contour = [...cap.slice(start), ...cap.slice(0, start), left];
    const drop = new THREE.Vector3(0, 0, depth).applyMatrix4(tilt);
    const xy = p => [p.x.toFixed(2), (-p.y).toFixed(2)].join(",");
    const walls = [];
    let run = [];
    for (let i = 1; i < contour.length; i++) {
      const a = contour[i - 1], b = contour[i];
      if (b.x > a.x + 0.001) {
        if (!run.length) run.push(a);
        run.push(b);
      } else if (run.length) {
        walls.push(run);
        run = [];
      }
    }
    const sides = walls.map((wall, j) => {
      const id = `side-${index}-${j}`;
      const stops = [];
      const x0 = wall[0].x;
      const width = wall.at(-1).x - x0;
      const offset = p => ((p.x - x0) / width).toFixed(4);
      for (let i = 1; i < wall.length; i++) {
        const a = wall[i - 1], b = wall[i];
        if (b.x - a.x < 5) continue;
        const colour = a.y > b.y ? palette.left : palette.right;
        for (const p of [a, b]) stops.push(`<stop offset="${offset(p)}" stop-color="${colour}"/>`);
      }
      const bottom = wall.map(p => p.clone().add(drop)).reverse();
      return `  <linearGradient id="${id}">${stops.join("")}</linearGradient>
  <polygon fill="url(#${id})" points="${[...wall, ...bottom].map(xy).join(" ")}"/>`;
    });
    return [...sides, `  <polygon fill="${palette.top}" points="${cap.map(xy).join(" ")}"/>`].join("\n");
  }

  const size = bounds.getSize(new THREE.Vector3());
  // Keep the same origin for the desk, its accessories and the assembly animation.
  const floor = +(-new THREE.Vector3(0, 0, 380).applyMatrix4(tilt).y).toFixed(2);
  // Crop the right side to the outer edge of the 1.6-unit outline.
  const viewBox = [bounds.min.x - 2, floor - bounds.max.y - 2, size.x + 2 + 0.8, size.y + 4]
    .map(n => +n.toFixed(2)).join(" ");
  return { floor, viewBox, plate: layers.join("\n") };
}
