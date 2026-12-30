/**
 * Extrude the header mark once, then export a reusable GLB and a lightweight
 * orthographic SVG for the homepage. Run with node _local/generators/build-jw-mark.mjs.
 */
import { readFile, writeFile } from "node:fs/promises";
import { build } from "esbuild";
import { chromium } from "playwright";

const assets = new URL("../../assets/", import.meta.url);
const source = await readFile(new URL("jamie-wilson-mark.svg", assets), "utf8");

// SVGLoader and GLTFExporter use the browser's DOM and binary file APIs.
const bundle = await build({
  stdin: {
    contents: `
      import * as THREE from "three";
      import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
      import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
      Object.assign(window, { THREE, SVGLoader, GLTFExporter });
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
  const { glb, svg } = await page.evaluate(buildMark, source);
  await writeFile(new URL("jw-isometric.glb", assets), Buffer.from(glb));
  await writeFile(new URL("jw-isometric.svg", assets), svg);
} finally {
  await browser.close();
}

async function buildMark(source) {
  const { THREE, SVGLoader, GLTFExporter } = window;
  const { paths } = new SVGLoader().parse(source);
  const depth = 76;
  const curveSegments = 6;
  const palette = { top: "#fffef9", left: "#d6d6d6", right: "#a8a8a8", ink: "#191a17" };
  const model = new THREE.Group();
  model.name = "JW";
  // The SVG's Y axis points down. Turn the artwork 45 degrees in its plane,
  // then tilt for equal foreshortening of all axes and 30° diagonals.
  const tilt = new THREE.Matrix4().makeRotationX(Math.acos(-1 / Math.sqrt(3)))
    .multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 4));
  const strokes = paths.filter(path => path.userData.style.fill !== "none")
    .map(path => SVGLoader.createShapes(path)[0])
    .sort((a, b) => a.getPoint(0).x - b.getPoint(0).x);
  if (strokes.length !== 3) throw new Error("Expected three filled contours in the JW logo.");

  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 });
  const layers = [];
  const bounds = new THREE.Box3();
  for (const [index, shape] of strokes.entries()) {
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, curveSegments, bevelEnabled: false });
    const { normal } = geometry.attributes;
    const colours = [];
    for (let i = 0; i < normal.count; i++) {
      const face = normal.getZ(i) < -0.9 ? "top" : normal.getX(i) < 0 ? "left" : "right";
      colours.push(...new THREE.Color(palette[face]).toArray());
    }
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
    geometry.deleteAttribute("uv");
    geometry.applyMatrix4(tilt);
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = ["J", "W middle", "W right"][index];
    model.add(mesh);
    bounds.expandByObject(mesh);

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
  // Move the lower plate along the same axis as the extrusion. Its projected
  // offset in the SVG and its physical separation in the GLB stay in sync.
  const offset = new THREE.Vector3(0, 0, 380).applyMatrix4(tilt);
  const box = [bounds.min.x - 2, -bounds.max.y - 2, size.x + 4, size.y - offset.y + 4].map(n => n.toFixed(2));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(" ")}" stroke="${palette.ink}" stroke-width="1.6" stroke-linejoin="round">
  <title>JW</title>
  <style>@media (max-width: 240px) { svg { stroke-width: 3; } }</style>
  <defs>
  <g id="plate">
${layers.join("\n")}
  </g>
  </defs>
  <use href="#plate" y="${(-offset.y).toFixed(2)}"/>
  <use href="#plate"/>
</svg>
`;
  const center = bounds.getCenter(new THREE.Vector3());
  for (const mesh of model.children) mesh.geometry.translate(-center.x, -center.y, -center.z);
  const stack = new THREE.Group();
  const lower = model.clone();
  lower.name = "Lower JW";
  model.name = "Upper JW";
  lower.position.copy(offset).multiplyScalar(0.5);
  model.position.copy(offset).multiplyScalar(-0.5);
  stack.add(lower, model);
  stack.scale.setScalar(1 / size.x);
  const glb = await new GLTFExporter().parseAsync(stack, { binary: true });
  return { glb: Array.from(new Uint8Array(glb)), svg };
}
