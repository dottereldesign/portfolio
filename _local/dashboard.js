const $ = id => document.getElementById(id);
const session = $("session");
const headers = { "X-Portfolio-Local": "1" };
let selected = /^#[\da-f-]{36}$/.test(location.hash) ? location.hash.slice(1) : "";
let etag, current, busy;
let historyRows = [];
const ms = value => value == null ? "—" : value + " ms";
const time = value => (value / 1000).toFixed(2) + "s";
const kb = value => value == null ? "—" : (value / 1024).toFixed(1) + " KB";
const date = row => new Date(row.start).toLocaleString("en-NZ", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", second: "2-digit" });
function node(tag, content, className) {
  const el = document.createElement(tag);
  if (content instanceof Node) el.append(content);
  else el.textContent = content;
  if (className) el.className = className;
  return el;
}

function stats(id, items) {
  $(id).replaceChildren(...items.map(([label, value, info, issue]) => {
    const cell = document.createElement("div");
    const number = node("dd", value, issue ? "warn" : "");
    if (info) number.append(node("small", info));
    cell.append(node("dt", label), number);
    return cell;
  }));
}

function table(id, heading, rows, empty) {
  const wrap = $(id);
  if (!rows.length) return wrap.replaceChildren(node("p", empty));
  const table = document.createElement("table");
  const head = table.createTHead().insertRow();
  for (const title of heading) head.append(node("th", title));
  const body = table.createTBody();
  for (const [cells, style] of rows) {
    const tr = body.insertRow();
    if (style) tr.className = style;
    for (const value of cells) tr.append(node("td", value));
  }
  wrap.replaceChildren(table);
}

function showMotion() {
  const { motion, metrics, elapsed } = current;
  $("sampling").textContent = metrics.frames + " frame intervals sampled";
  const span = Math.max(1, ...motion.map(row => row.duration == null ? elapsed : row.start + row.duration));
  table("animations", ["Effect", "Timeline", "Start", "Duration", "Gaps", "Worst"], motion.map(row => {
    const bar = document.createElement("i");
    const duration = row.duration ?? (elapsed - row.start);
    bar.style.left = 100 * row.start / span + "%";
    bar.style.width = 100 * duration / span + "%";
    bar.title = row.name + " · " + time(row.start) + " – " + time(row.start + duration);
    return [[row.name, node("div", bar, "track"), time(row.start), row.duration == null ? "Open" : ms(duration),
      row.frames ? row.gaps : "—", ms(row.peak || null)]];
  }), "No motion recorded yet. Try scrolling or changing theme.");
}

function showLog() {
  const mode = $("filter").value;
  const flags = current.events.filter(e => e.kind === "Flag");
  const events = current.events.filter(e => {
    if (mode === "flags") return flags.some(f => Math.abs(e.at - f.at) <= 2000);
    if (mode === "motion") return ["Frame", "Gap", "Task", "Shift", "Input"].includes(e.kind);
    if (mode === "errors") return ["Warning", "Error"].includes(e.kind);
    return true;
  }).sort((a, b) => b.at - a.at);
  $("notes").textContent = flags.length + " markers · Up to 62 recent entries, newest first. A long task, frame and gap can describe the same pause.";
  table("events", ["Time", "Type", "View", "Detail"], events.map(e => [
    [time(e.at), e.kind, e.section, e.message],
    e.kind === "Flag" ? "flag" : ["Warning", "Error"].includes(e.kind) ? "warn" : "",
  ]), "No matching events.");
}

function showNetwork() {
  const { resources, metrics } = current;
  const key = $("sort").value;
  const sorted = [...resources].sort((a, b) => key === "at" ? a.at - b.at : (b[key] ?? -1) - (a[key] ?? -1));
  $("requests").textContent = metrics.requests + " resources · " + kb(metrics.bytes) +
    " measured transfer. Excludes the document and recorder. Up to 55 slowest requests retained. A dash means timing or size was unavailable.";
  table("resources", ["Resource", "Type", "Start", "Time", "Transfer", "HTTP"], sorted.map(row => [
    [row.name, row.type, time(row.at), ms(row.ms), kb(row.bytes), row.status || "—"], row.status >= 400 ? "warn" : "",
  ]), "No requests recorded.");
}

function show() {
  const row = historyRows.find(record => record.id === selected) || (!selected && historyRows[0]);
  $("report").hidden = !row;
  $("empty").hidden = !!row;
  $("clear").disabled = historyRows.length === 0;
  if (!row) {
    current = null;
    if (selected) $("empty").textContent = "Waiting for this recording. Choose Most recent if you cleared it or it expired.";
    return;
  }
  if (row.id === current?.id && row.elapsed === current.elapsed) return;
  current = row;
  const m = row.metrics;
  const has = type => row.supported.includes(type);
  $("context").textContent = [row.page, date(row), row.viewport, row.theme, row.reduced ? "Reduced motion" : "Full motion",
    time(row.elapsed) + " recorded"].filter(Boolean).join(" · ");
  stats("summary", [
    ["Largest paint", ms(m.lcp), m.largest || "Latest candidate"],
    ["Frame gaps", m.gaps, "≥ 34 ms · " + ms(m.peak || null) + " worst", m.gaps > 0],
    ["Long tasks", has("longtask") ? m.tasks : "—", has("longtask") ? m.blocking + " ms beyond 50 ms" : "Unavailable", m.tasks > 0],
    ["Errors", m.errors, row.events.filter(e => e.kind === "Flag").length + " markers", m.errors > 0],
  ]);
  stats("details", [
    ["First byte", ms(m.ttfb)], ["First content", ms(m.fcp)], ["DOM ready", ms(m.dom)], ["Load event", ms(m.load)],
    ["Layout shift (CLS)", m.cls?.toFixed(4) ?? "—"], ["P95 frame gap", m.p95 >= 500 ? "≥ 500 ms" : ms(m.p95)],
    ["Longest task", ms(m.longest)], ["Slowest input ≥ 40 ms", ms(m.input)],
  ]);
  const missing = ["paint", "largest-contentful-paint", "layout-shift", "longtask", "event", "long-animation-frame"].filter(type => !has(type));
  $("support").textContent = "A dash means no qualifying observation. Measurements are local and can include development tooling. " +
    (missing.length ? "Unsupported in this browser — " + missing.join(", ") : "All timing observers available.");
  showMotion();
  showLog();
  showNetwork();
}

async function update() {
  if (busy || document.hidden) return;
  busy = true;
  try {
    const response = await fetch("reports", { headers: etag ? { ...headers, "If-None-Match": etag } : headers });
    if (response.status !== 304) {
      if (!response.ok) throw new Error();
      historyRows = await response.json();
      const options = historyRows.map(row => new Option(row.page + " · " + date(row), row.id));
      if (selected && !historyRows.some(row => row.id === selected)) options.unshift(new Option("Linked session", selected));
      session.replaceChildren(new Option("Most recent", ""), ...options);
      session.value = selected;
      show();
      etag = response.headers.get("etag");
    }
    $("status").textContent = "Local · live";
    $("status").className = "label";
  } catch {
    $("status").textContent = "Offline · retrying";
    $("status").className = "label offline";
  } finally { busy = false; }
}
session.onchange = () => {
  selected = session.value;
  history.replaceState(null, "", location.pathname + (selected ? "#" + selected : ""));
  show();
};
$("filter").onchange = showLog;
$("sort").onchange = showNetwork;
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(JSON.stringify(current, null, 2));
    $("feedback").textContent = "Report copied.";
  } catch { $("feedback").textContent = "Clipboard unavailable. Download the JSON instead."; }
  setTimeout(() => { $("feedback").textContent = ""; }, 3200);
};
$("download").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(current, null, 2)], { type: "application/json" }));
  a.download = "portfolio-" + current.start + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$("clear").onclick = async () => {
  if (!confirm("Clear all local performance recordings? Refresh the portfolio afterwards to record again.")) return;
  try {
    const response = await fetch("reports", { method: "DELETE", headers });
    if (!response.ok) throw new Error();
    selected = etag = "";
    history.replaceState(null, "", location.pathname);
    await update();
  } catch { $("feedback").textContent = "Couldn’t clear history. Check the local server."; }
};
document.addEventListener("visibilitychange", update);
setInterval(update, 2500);
update();
