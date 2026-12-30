import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "../pages.js";

const read = (file) => readFile(new URL(`../../${file}`, import.meta.url), "utf8");
const site = new URL("https://dottereldesign.github.io/portfolio/");

test("links and assets resolve under the GitHub Pages project path", async () => {
  for (const { route, file } of pages) {
    const html = await read(file);
    const base = new URL(route.slice(1), site);
    for (const [, reference] of html.matchAll(/\b(?:href|src|data-src)="([^"]+)"/g)) {
      const url = new URL(reference, base);
      if (url.origin !== site.origin) continue;
      const context = file + " links to " + reference;
      assert.ok(url.pathname.startsWith(site.pathname), context);
      const localPath = url.pathname.slice(site.pathname.length);
      const target = localPath.endsWith("/") || !localPath ? localPath + "index.html" : localPath;
      const info = await stat(new URL("../../" + target, import.meta.url));
      assert.ok(info.isFile(), context);
    }
  }
});

test("the Lewis Pass illustration uses the JW neutral and accent swatches", async () => {
  const html = await read("index.html");
  const colours = new Set([...html.matchAll(/data-colours="([^"]+)"/g)]
    .flatMap(match => match[1].toLowerCase().split(" ")));
  const scene = await read("assets/story/pass-3.svg");
  for (const hex of new Set(scene.match(/#[a-f\d]{6}\b/gi))) {
    assert.ok(colours.has(hex.toLowerCase()), `${hex} is missing from the footer palette`);
  }
});

test("homepage retains its recruiter-focused SEO and project content", async () => {
  const html = await read("index.html");
  const projectCards = html.match(/<a class="project-card(?:\s[^\"]*)?"/g) || [];

  assert.match(html, /<title>Jamie Wilson \| Christchurch Web Developer<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/dottereldesign\.github\.io\/portfolio\/"/);
  assert.match(html, /"@type": "ProfilePage"/);
  assert.match(html, /"@type": "Person"/);
  const hero = html.split('<section class="hero__content">')[1].split("</section>")[0];
  assert.doesNotMatch(hero, /Creative Design|Part designer, part developer|Explore my work/i);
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

test("every portfolio page links to the same adaptive favicon and PNG fallbacks", async () => {
  for (const { file } of pages) {
    const html = await read(file);
    const prefix = "../".repeat(file.split("/").length - 1) + "assets/favicons/";
    const links = html.match(/<link\b[^>]*rel="(?:icon|apple-touch-icon)"[^>]*>/g) || [];
    assert.ok(links.some(tag => tag.includes(`href="${prefix}jw.svg"`) && tag.includes('type="image/svg+xml"')), file);
    for (const theme of ["light", "dark"]) {
      const link = links.find(tag => tag.includes(`media="(prefers-color-scheme: ${theme})"`));
      assert.ok(link?.includes(`href="${prefix}favicon-${theme}.png?v=`), file);
    }
    const touch = links.find(tag => tag.includes('rel="apple-touch-icon"'));
    assert.ok(touch?.includes(`href="${prefix}apple-touch-icon.png?v=`), file);
    assert.doesNotMatch(html, /data:image\/svg\+xml/);
  }
});

test("the legacy favicon includes small and high-resolution JW icons", async () => {
  const icon = await readFile(new URL("../../favicon.ico", import.meta.url));
  assert.equal(icon.readUInt16LE(2), 1);
  const sizes = Array.from({ length: icon.readUInt16LE(4) }, (_, i) => icon[6 + i * 16]);
  for (const size of [16, 32, 48, 64]) assert.ok(sizes.includes(size));
});

test("the sitemap lists only indexable pages", async () => {
  const sitemap = await read("sitemap.xml");
  const indexable = [];
  for (const { route, file } of pages) {
    const html = await read(file);
    if (!/<meta name="robots" content="[^"]*noindex/i.test(html)) {
      indexable.push(new URL(route.slice(1), site).href);
    }
  }
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  assert.deepEqual(locations.sort(), indexable.sort());
});

test("robots.txt points to the sitemap and the action plan requests no indexing", async () => {
  const [robots, actionPlan] = await Promise.all([
    read("robots.txt"),
    read("action-plan/index.html"),
  ]);

  assert.match(robots, /Sitemap: https:\/\/dottereldesign\.github\.io\/portfolio\/sitemap\.xml/);
  assert.match(actionPlan, /<title>Portfolio Action Plan \| Jamie Wilson<\/title>/);
  assert.match(actionPlan, /<meta name="robots" content="noindex,follow"/);
  assert.match(actionPlan, /No boxes are interactive/);
  assert.match(actionPlan, /Jade Software/);
  assert.doesNotMatch(actionPlan, /type="checkbox"/);
});

test("homepage footer keeps four contact links and a separate logo linking to the top", async () => {
  const html = await read("index.html");
  const footer = html.split('<footer class="site-footer">')[1].split("</footer>")[0];
  assert.doesNotMatch(footer, /full-time web developer|Available in Christchurch|CV|action-plan|logo-options/);
  const contacts = footer.match(/<nav\b[^>]*>([\s\S]*?)<\/nav>/)[1];
  assert.equal(contacts.match(/<a\b[^>]*href=/g).length, 4);
  assert.doesNotMatch(contacts, /href="#top"/);
  assert.match(footer, /href="#top"/);
  assert.match(footer, /class="site-footer__copyright"/);
});

test("logo options page presents three generated 3x3 navbar concept sheets", async () => {
  const [html, homepage, actionPlan] = await Promise.all([
    read("logo-options/index.html"),
    read("index.html"),
    read("action-plan/index.html"),
  ]);
  const sheets = html.match(/class="concept-sheet__numbers"/g) || [];
  const labels = html.match(/<span(?: class="is-active")?>(?:0[1-9]|1[0-8]|02[A-I])<\/span>/g) || [];

  assert.equal(sheets.length, 3);
  assert.equal(labels.length, 27);
  assert.match(html, /Twenty-seven ways to sign the work/);
  assert.match(html, /Option 08 is active/);
  assert.match(html, /assets\/logo-options\/jw-logo-concepts\.png/);
  assert.match(html, /assets\/logo-options\/jw-logo-concepts-new-directions\.png/);
  assert.match(html, /assets\/logo-options\/jw-logo-concept-02-variations\.png/);
  assert.match(html, /width="1254" height="1254"/);
  assert.doesNotMatch(html, /<svg\b/);

  assert.match(homepage, /src="assets\/jamie-wilson-mark\.svg(?:\?v=[^"]+)?"/);
  assert.match(actionPlan, /src="\.\.\/assets\/jamie-wilson-mark\.svg(?:\?v=[^"]+)?"/);
  assert.match(html, /src="\.\.\/assets\/jamie-wilson-mark\.svg(?:\?v=[^"]+)?"/);
});

test("the former career journey is removed and the action plan reflects current priorities", async () => {
  const [html, actionPlan, cv] = await Promise.all([
    read("index.html"),
    read("action-plan/index.html"),
    stat(new URL("../../assets/Jamie-Wilson-CV-v2.pdf", import.meta.url)),
  ]);

  assert.doesNotMatch(html, /id="journey"/);
  assert.doesNotMatch(html, /class="career-path"/);
  assert.doesNotMatch(html, /The path so far/);
  assert.doesNotMatch(html, /From study/);
  assert.doesNotMatch(actionPlan, /Add ownership metadata/i);
  assert.doesNotMatch(actionPlan, /Draft the Waikato/i);
  assert.doesNotMatch(actionPlan, /Draft one more client/i);
  assert.ok(cv.size > 5_000, "CV #2 should be a populated PDF");
});

test("the homepage omits the laptop artwork, dock and preload", async () => {
  const html = await read("index.html");
  assert.doesNotMatch(html, /assets\/laptop\/|data-static-laptop|data-laptop-dock/);
});

test("homepage display headings and body copy have safe vertical spacing", async () => {
  const sectionStyles = await read("src/styles/sections.css");

  assert.match(sectionStyles, /\.capabilities h2 \{[^}]*line-height: 0\.98;/);
  assert.match(sectionStyles, /padding-block: 0\.06em 0\.13em/);
  assert.match(sectionStyles, /\.capabilities__lede \{[^}]*line-height: 1\.7;/);
});

test("source files stay divided by responsibility", async () => {
  const rootEntry = await read("src/js/main.js");
  const sourceRoot = fileURLToPath(new URL("../../src/js/", import.meta.url));
  const sourceFiles = [];
  const stylesheetFiles = ["base.css", "sections.css", "themes.css", "responsive.css"];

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

  for (const file of stylesheetFiles) {
    const contents = await read(`src/styles/${file}`);
    const lineCount = contents.split(/\r?\n/).length;
    assert.ok(lineCount <= 900, `${file} has grown beyond the 900-line stylesheet limit`);
  }

  await assert.rejects(stat(new URL("../../motion-lab.js", import.meta.url)));
  await assert.rejects(stat(new URL("../../styles.css", import.meta.url)));
});

test("README describes the live work instead of promising future projects", async () => {
  const readme = await read("README.md");
  assert.doesNotMatch(readme, /Projects and case studies will be added/i);
  assert.match(readme, /First Draft/);
  assert.match(readme, /npm run test/i);
});
