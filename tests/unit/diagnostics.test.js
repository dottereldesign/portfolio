import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer, request } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { reports } from "../../_local/server.mjs";

async function preview(t, file) {
  const handler = await reports(file);
  const server = createServer(handler);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise(resolve => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const headers = { origin, "x-portfolio-local": "1", "content-type": "application/json" };

  function send(method, body, requestHeaders = headers) {
    return new Promise((resolve, reject) => {
      const req = request(`${origin}/command-centre/reports`, {
        method, headers: requestHeaders, agent: false,
      }, res => {
        let text = "";
        res.setEncoding("utf8");
        res.on("data", chunk => { text += chunk; });
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, text }));
      });
      req.on("error", reject);
      req.end(body);
    });
  }
  return { send, headers };
}

test("local diagnostics reject invalid hosts, origins, headers and report bodies", async t => {
  const { send, headers } = await preview(t);
  assert.equal((await send("GET", null, {})).status, 403);
  assert.equal((await send("GET", null, { "x-portfolio-local": "1", host: "example.org" })).status, 403);
  assert.equal((await send("DELETE", null, { ...headers, origin: "https://example.org" })).status, 403);
  assert.equal((await send("DELETE", null, { "x-portfolio-local": "1" })).status, 403);
  assert.equal((await send("POST", "{}", { ...headers, "content-type": "text/plain" })).status, 415);
  assert.equal((await send("POST", "{")).status, 400);
  assert.equal((await send("POST", "{}")).status, 400);
  assert.equal((await send("POST", JSON.stringify("x".repeat(50001)))).status, 413);
  assert.equal((await send("GET")).text, "[]");
});

test("diagnostics retain the latest 12 sessions, survive reload and stay cleared after late updates", async t => {
  const dir = await mkdtemp(join(tmpdir(), "portfolio-reports-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = join(dir, "history.json");
  const { send, headers } = await preview(t, file);
  const base = Date.now() - 60_000;
  const sessions = Array.from({ length: 13 }, (_, index) => ({
    id: `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`,
    start: base + index, elapsed: 100, events: [], resources: [], motion: [], metrics: {},
  }));

  // Post the oldest last so arrival order cannot determine which session is dropped.
  for (const session of sessions.reverse()) {
    assert.equal((await send("POST", JSON.stringify(session))).status, 204);
  }
  const expected = sessions.slice(0, 12);
  const initial = await send("GET");
  assert.equal(initial.status, 200);
  assert.equal(initial.headers["cache-control"], "no-store");
  assert.deepEqual(JSON.parse(initial.text), expected);
  const conditional = { ...headers, "if-none-match": initial.headers.etag };
  assert.equal((await send("GET", null, conditional)).status, 304);

  const updated = { ...sessions[0], elapsed: 200 };
  assert.equal((await send("POST", JSON.stringify(updated))).status, 204);
  assert.equal((await send("POST", JSON.stringify(sessions[0]))).status, 204);
  expected[0] = updated;
  assert.deepEqual(JSON.parse((await send("GET", null, conditional)).text), expected);
  const reopened = await preview(t, file);
  assert.deepEqual(JSON.parse((await reopened.send("GET")).text), expected);

  assert.equal((await reopened.send("DELETE")).status, 204);
  assert.equal((await reopened.send("POST", JSON.stringify(updated))).status, 410);
  assert.deepEqual(JSON.parse((await reopened.send("GET")).text), []);
  assert.deepEqual(JSON.parse(await readFile(file, "utf8")).sessions, []);
  const restarted = await preview(t, file);
  assert.equal((await restarted.send("POST", JSON.stringify(updated))).status, 410);
});
