// Only the loopback preview servers install this middleware. No public entry point.
import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import { dirname } from "node:path";

const prefix = "/command-centre/";
const files = new Map([
  ["", ["index.html", "text/html"]],
  ["dashboard.css", ["dashboard.css", "text/css"]],
  ["dashboard.js", ["dashboard.js", "text/javascript"]],
  ["capture.js", ["capture.js", "text/javascript"]],
]);

export function instrument(html) {
  if (!html.includes("</footer>")) return html;
  return html.replace("</head>", '<script defer src="/command-centre/capture.js"></script>\n  </head>')
    .replace("</footer>", `<a href="/command-centre/" target="_blank" rel="noopener"
        style="display:block;width:fit-content;margin:1.5rem auto 0;padding:.65rem .9rem;border:1px solid currentColor;border-radius:3px;font-weight:500;font-size:12px;text-decoration:none">
        Command Centre <span aria-hidden="true">↗</span></a>\n      </footer>`);
}

// One bounded file outside the served directory. The test server uses memory only.
export async function reports(file) {
  let history = [];
  let clearedAt = 0;
  if (file) {
    await mkdir(dirname(file), { recursive: true });
    try {
      const saved = JSON.parse(await readFile(file, "utf8"));
      if (Array.isArray(saved.sessions)) history = saved.sessions.slice(0, 12);
      clearedAt = saved.clearedAt || 0;
    } catch (error) {
      if (error.code !== "ENOENT") console.warn("Unreadable local performance history", error.message);
    }
  }
  let revision = Date.now();
  let saving = Promise.resolve();
  async function save() {
    revision++;
    if (!file) return;
    saving = saving.catch(() => {}).then(async () => {
      await writeFile(file + ".tmp", JSON.stringify({ clearedAt, sessions: history }, null, 2), { mode: 0o600 });
      await rename(file + ".tmp", file);
    });
    await saving;
  }
  return async function local(req, res, next) {
    const path = req.url.split("?")[0];
    if (!path.startsWith(prefix)) return next();
    const name = path.slice(prefix.length);
    const host = req.headers.host;
    const stop = status => res.writeHead(status).end();
    if (!/^(127\.0\.0\.1|localhost|\[::1\])(:\d+)?$/.test(host) ||
        !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(req.socket.remoteAddress) ||
        (req.headers.origin && req.headers.origin !== `http://${host}`)) return stop(403);
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    res.setHeader("X-Frame-Options", "DENY");
    try {
      if (files.has(name) && req.method === "GET") {
        const [filename, mime] = files.get(name);
        res.setHeader("Content-Type", mime + "; charset=utf-8");
        return res.end(await readFile(new URL(filename, import.meta.url)));
      }
      if (name !== "reports") return stop(404);
      if (req.headers["x-portfolio-local"] !== "1") return stop(403);
      if (req.method === "GET") {
        if (req.headers["if-none-match"] === `"${revision}"`) return stop(304);
        res.setHeader("ETag", `"${revision}"`);
        res.setHeader("Content-Type", "application/json");
        return res.end(JSON.stringify(history));
      }
      if (req.headers.origin !== `http://${host}`) return stop(403);
      if (req.method === "DELETE") {
        clearedAt = Date.now();
        history = [];
      } else if (req.method === "POST") {
        if (req.headers["content-type"] !== "application/json") return stop(415);
        let data = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          data += chunk;
          if (data.length > 50000) return stop(413);
        }
        const report = JSON.parse(data);
        if (!/^[\da-f-]{36}$/.test(report?.id) || !Number.isFinite(report.start) ||
            !Number.isFinite(report.elapsed) || !Array.isArray(report.events) ||
            !Array.isArray(report.resources) || !Array.isArray(report.motion) || !report.metrics) return stop(400);
        const previous = history.find(s => s.id === report.id);
        if (report.start <= clearedAt) return stop(410);
        if (previous?.elapsed >= report.elapsed) return stop(204);
        history = [report, ...history.filter(s => s.id !== report.id)]
          .sort((a, b) => b.start - a.start).slice(0, 12);
      } else return stop(405);
      await save();
      return stop(204);
    } catch (error) {
      if (error instanceof SyntaxError) return stop(400);
      console.error("Local diagnostics", error.message);
      return stop(500);
    }
  };
}

export function previewPlugin(file) {
  return {
    name: "portfolio-local-diagnostics",
    async configureServer(server) { server.middlewares.use(await reports(file)); },
    transformIndexHtml: { order: "post", handler: instrument },
  };
}
