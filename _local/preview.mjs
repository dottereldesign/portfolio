import { createReadStream } from "node:fs";
import { access, readFile, stat } from "node:fs/promises";
import { instrument, reports } from "./server.mjs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("../", import.meta.url)));
const port = Number(process.env.PORT) || 4174;
const mimeTypes = {
  ".avif": "image/avif",
  ".css": "text/css; charset=utf-8",
  ".glb": "model/gltf-binary",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
};

const local = await reports();
const server = createServer((request, response) => local(request, response, async () => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, `http://${request.headers.host}`).pathname);
    const requestedPath = normalize(pathname).replace(/^[/\\]+/, "");
    let filePath = resolve(join(root, requestedPath));

    if (filePath !== root && !filePath.startsWith(`${root}${sep}`)) {
      response.writeHead(403).end("Forbidden");
      return;
    }

    if ((await stat(filePath)).isDirectory()) filePath = join(filePath, "index.html");
    await access(filePath);

    response.writeHead(200, {
      "Cache-Control": "no-store",
      "Content-Type": mimeTypes[extname(filePath).toLowerCase()] || "application/octet-stream",
    });
    if (extname(filePath) === ".html") response.end(instrument(await readFile(filePath, "utf8")));
    else createReadStream(filePath).pipe(response);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
  }
}));

server.listen(port, "127.0.0.1", () => {
  process.stdout.write(`Portfolio test server listening on http://127.0.0.1:${port}\n`);
});

const closeServer = () => server.close(() => process.exit(0));
process.on("SIGINT", closeServer);
process.on("SIGTERM", closeServer);
