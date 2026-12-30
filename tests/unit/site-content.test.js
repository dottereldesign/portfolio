import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const read = (file) => readFile(new URL(`../../${file}`, import.meta.url), "utf8");
const site = new URL("https://dottereldesign.github.io/portfolio/");
const html = await read("index.html");

test("links and assets resolve under the GitHub Pages project path", async () => {
  for (const [, reference] of html.matchAll(/\b(?:href|src|data-src)="([^"]+)"/g)) {
    const url = new URL(reference, site);
    if (url.origin !== site.origin) continue;
    const context = "index.html links to " + reference;
    assert.ok(url.pathname.startsWith(site.pathname), context);
    const target = url.pathname.slice(site.pathname.length) || "index.html";
    const info = await stat(new URL("../../" + target, import.meta.url));
    assert.ok(info.isFile(), context);
    if (target === "index.html" && url.hash) {
      assert.ok(html.includes(`id="${url.hash.slice(1)}"`), context);
    }
  }
});

test("About illustrations use the JW neutral and accent swatches", async () => {
  const colours = new Set([...html.matchAll(/data-colours="([^"]+)"/g)]
    .flatMap(match => match[1].toLowerCase().split(" ")));
  const { capstoneOriginal, capstone } = await import("../../src/js/story-options.js");
  const stills = [capstoneOriginal, ...capstone].map(entry => entry[2]);
  assert.equal(new Set(stills).size, 11);
  for (const file of ["assets/story/pass-3.svg", "assets/story/timetable.svg", ...stills]) {
    const scene = await read(file);
    if (stills.includes(file)) assert.doesNotMatch(scene, /<(?:animate\w*|script|set)\b|@keyframes/i);
    for (const hex of new Set(scene.match(/#[a-f\d]{6}\b/gi))) {
      assert.ok(colours.has(hex.toLowerCase()), `${file} uses ${hex} outside the footer palette`);
    }
  }
});

test("the flat and layered HatchLink dashboards share the school shortcuts", async () => {
  const { capstoneOriginal, capstone } = await import("../../src/js/story-options.js");
  for (const [, , file] of [capstoneOriginal, capstone[0]]) {
    const scene = await read(file);
    for (const label of ["Merrin School", "Upcoming Events", "Latest Newsletter", "Newsletters", "Events",
      "Payments", "Resources", "Absence", "Forms", "Information", "Volunteer", "Our People"]) {
      assert.ok(scene.includes(`>${label}</text>`), `${file} is missing ${label}`);
    }
  }
});

test("homepage retains its recruiter-focused SEO and project content", () => {
  const projectCards = html.match(/<a class="project-card(?:\s[^\"]*)?"/g) || [];

  assert.match(html, /<title>Jamie Wilson \| Christchurch Web Developer<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/dottereldesign\.github\.io\/portfolio\/"/);
  assert.match(html, /"@type": "ProfilePage"/);
  assert.match(html, /"@type": "Person"/);
  assert.match(html, /<h1\b[^>]*aria-label="Designer and Developer"/);
  assert.equal(projectCards.length, 6);
});

test("the adaptive favicon uses the header JW paths and browser colour scheme", async () => {
  const mark = await read("assets/jamie-wilson-mark.svg");
  const icon = await read("assets/favicons/jw.svg");
  const paths = svg => Array.from(svg.matchAll(/<path\b[^>]*\bd="([^"]+)"/g), match => match[1]);
  assert.ok(paths(mark).length > 0);
  assert.match(mark, /<svg\b[^>]*color="#191a17"/);
  assert.doesNotMatch(mark, /(?:fill|stroke)="#/);
  assert.deepEqual(paths(icon), paths(mark));
  assert.match(icon, /prefers-color-scheme:\s*dark/);
});

test("the homepage links to the JW mark, adaptive favicon and PNG fallbacks", () => {
  assert.match(html, /src="assets\/jamie-wilson-mark\.svg(?:\?v=[^"]+)?"/);
  const links = html.match(/<link\b[^>]*rel="(?:icon|apple-touch-icon)"[^>]*>/g) || [];
  assert.ok(links.some(tag => tag.includes('href="assets/favicons/jw.svg"') && tag.includes('type="image/svg+xml"')));
  for (const theme of ["light", "dark"]) {
    const link = links.find(tag => tag.includes(`media="(prefers-color-scheme: ${theme})"`));
    assert.ok(link?.includes(`href="assets/favicons/favicon-${theme}.png?v=`), theme);
  }
  const touch = links.find(tag => tag.includes('rel="apple-touch-icon"'));
  assert.ok(touch?.includes('href="assets/favicons/apple-touch-icon.png?v='));
  assert.doesNotMatch(html, /data:image\/svg\+xml/);
});

test("the legacy favicon includes small and high-resolution JW icons", async () => {
  const icon = await readFile(new URL("../../favicon.ico", import.meta.url));
  assert.equal(icon.readUInt16LE(2), 1);
  const sizes = Array.from({ length: icon.readUInt16LE(4) }, (_, i) => icon[6 + i * 16]);
  for (const size of [16, 32, 48, 64]) assert.ok(sizes.includes(size));
});

test("robots.txt points to the sitemap listing only the indexable homepage", async () => {
  const [robots, sitemap] = await Promise.all([read("robots.txt"), read("sitemap.xml")]);
  assert.ok(robots.includes(`Sitemap: ${site.href}sitemap.xml`));
  assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/i);
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual(locations, [site.href]);
});

test("homepage footer keeps four contact links and a separate logo linking to the top", () => {
  const footer = html.split('<footer class="site-footer">')[1].split("</footer>")[0];
  assert.doesNotMatch(footer, /full-time web developer|Available in Christchurch|CV/);
  const contacts = footer.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)[1];
  assert.equal(contacts.match(/<a\b[^>]*href=/g).length, 4);
  assert.doesNotMatch(contacts, /href="#top"/);
  assert.match(footer, /href="#top"/);
  assert.match(footer, /class="site-footer__copyright"/);
});

test("both homepage CV links point to the published PDF", async () => {
  const links = html.match(/href="assets\/Jamie-Wilson-CV\.pdf(?:\?v=[^"]+)?"/g) || [];
  assert.equal(links.length, 2);
  const cv = await readFile(new URL("../../assets/Jamie-Wilson-CV.pdf", import.meta.url));
  assert.equal(cv.toString("ascii", 0, 5), "%PDF-");
  assert.ok(cv.length > 5_000, "The CV should be a populated PDF");
});

test("source files stay divided by responsibility", async () => {
  const rootEntry = await read("src/js/main.js");
  const sourceRoot = fileURLToPath(new URL("../../src/js/", import.meta.url));
  const sourceFiles = [];
  const stylesheetFiles = await readdir(new URL("../../src/styles/", import.meta.url));

  const collect = async (directory) => {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) await collect(path);
      else if (entry.name.endsWith(".js")) sourceFiles.push(path);
    }
  };

  await collect(sourceRoot);
  assert.ok(rootEntry.trim().split(/\r?\n/).length <= 12, "main.js should remain a small module manifest");

  for (const file of sourceFiles) {
    const contents = await readFile(file, "utf8");
    const lineCount = contents.split(/\r?\n/).length;
    assert.ok(lineCount <= 800, `${file} has grown beyond the 800-line module limit`);
  }

  for (const file of stylesheetFiles.filter(name => name.endsWith(".css"))) {
    const contents = await read(`src/styles/${file}`);
    const lineCount = contents.split(/\r?\n/).length;
    assert.ok(lineCount <= 900, `${file} has grown beyond the 900-line stylesheet limit`);
  }
});

test("README lists each portfolio link once and leaves out the phone link", async () => {
  const readme = await read("README.md");
  const links = text => [...text.matchAll(/<a\b[^>]*\bhref="([^"]+)"|(?<!!)\[[^\]]+\]\(([^)]+)\)/gi)]
    .map(match => match[1] || match[2])
    .filter(href => !href.startsWith("#"))
    .map(href => {
      const url = new URL(href, site);
      url.searchParams.delete("v");
      return url.href;
    });

  const expected = new Set(links(html).filter(href => !href.startsWith("tel:")));
  assert.deepEqual(links(readme).sort(), [...expected].sort());
});
