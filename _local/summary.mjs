// Read the desktop preview's own file even when the browser has been closed.
import { readFile } from "node:fs/promises";
import { join } from "node:path";

async function readSessions() {
  if (process.env.LOCALAPPDATA) {
    const file = join(process.env.LOCALAPPDATA, "JamiePortfolioPreview", "performance.json");
    try {
      return JSON.parse(await readFile(file, "utf8")).sessions;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  const url = "http://127.0.0.1:" + (Number(process.env.PORT) || 4174) + "/command-centre/reports";
  const response = await fetch(url, {
    headers: { "X-Portfolio-Local": "1" }, redirect: "error", signal: AbortSignal.timeout(1500),
  }).catch(() => null);
  return response?.ok ? response.json() : [];
}

const sessions = await readSessions();
const flagged = sessions.flatMap(session => session.events.filter(e => e.kind === "Flag")
  .map(event => ({ session, at: event.at, time: session.start + event.at })))
  .sort((a, b) => b.time - a.time)[0];

function print(session, marker) {
  const { page, start, viewport, metrics, motion, events } = session;
  const nearby = at => marker == null || Math.abs(marker - at) <= 2000;
  console.log(marker == null ? "Latest visit" : "Latest marker ±2 seconds",
    page, new Date(start + (marker || 0)).toLocaleString(), viewport);
  console.log("Session totals", {
    fcpMs: metrics.fcp, lcpMs: metrics.lcp, cls: metrics.cls,
    frameGaps: metrics.gaps, peakGapMs: metrics.peak, longTasks: metrics.tasks, errors: metrics.errors,
  });
  console.table(motion.filter(row => marker == null ||
    (row.start <= marker + 2000 && row.start + (row.duration ?? session.elapsed) >= marker - 2000)));
  console.table(events.filter(e => nearby(e.at)).slice(-16));
}

if (sessions.length) print(sessions[0]);
else console.log("Open the local portfolio to record a visit.");
if (flagged) print(flagged.session, flagged.at);
