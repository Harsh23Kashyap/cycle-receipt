const $ = (id) => document.getElementById(id);
let rows = [],
  current,
  p = 2,
  timer = null,
  position = -1,
  saved = "";
const fmt = (x) => Number(x).toFixed(6);
const sessionValues = new Map();
const storage = {
  get(key) {
    if (sessionValues.has(key)) return sessionValues.get(key);
    try {
      return localStorage.getItem(key) || "";
    } catch {
      return "";
    }
  },
  set(key, value) {
    sessionValues.set(key, value);
    try {
      localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
};
function available(ready) {
  document
    .querySelectorAll("#app button,#app select,#app textarea")
    .forEach((node) => (node.disabled = !ready));
}

function stop() {
  clearInterval(timer);
  timer = null;
  $("play").textContent = "Trace one lap";
  $("play").setAttribute("aria-pressed", "false");
  $("play").hidden = matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function loadNote() {
  saved = storage.get("cycle-receipt-note");
  $("note").value = saved;
}
function draw() {
  if (!current) return;
  const width = $("graph").getBoundingClientRect().width || 640,
    scale = document.body.classList.contains("larger") ? 1.2 : 1,
    labelUnits = (scale * 640) / width;
  $("graph").style.setProperty(
    "--graph-label",
    (18 * scale * 640) / width + "px",
  );
  $("graph").style.setProperty(
    "--graph-small-label",
    (14 * scale * 640) / width + "px",
  );
  $("graph").style.setProperty("--graph-node-label", 16 * labelUnits + "px");
  const c = current,
    m = c.support.length,
    cx = 235,
    cy = 225,
    r = 145;
  const points = c.support.map((v, i) => [
    cx + r * Math.cos(-Math.PI / 2 + (2 * Math.PI * i) / m),
    cy + r * Math.sin(-Math.PI / 2 + (2 * Math.PI * i) / m),
  ]);
  points.push([550, 225]);
  let svg =
    '<title id="graph-title">Cyclic workflow and outside connections</title><desc id="graph-desc">' +
    m +
    " cycle vertices, period " +
    p +
    '. Boundary edges are dashed; the optional internal shortcut is dotted. Exact edge weights are available in the receipt table.</desc><defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke"/></marker></defs>';
  for (const [a, b, w] of c.edges) {
    const [x, y] = points[a],
      [xx, yy] = points[b],
      boundary = a === m || b === m,
      shortcut = a === 0 && b === 2;
    const color = boundary
      ? "var(--rust)"
      : shortcut
        ? "var(--gold)"
        : "var(--moss)";
    let dx = xx - x,
      dy = yy - y,
      len = Math.hypot(dx, dy),
      nx = -dy / len,
      ny = dx / len;
    const bend = boundary ? 35 : shortcut ? -25 : 8;
    const sx = x + (dx / len) * 26,
      sy = y + (dy / len) * 26,
      ex = xx - (dx / len) * 30,
      ey = yy - (dy / len) * 30;
    svg += `<path d="M${sx} ${sy} Q${(x + xx) / 2 + nx * bend} ${(y + yy) / 2 + ny * bend} ${ex} ${ey}" fill="none" stroke="${color}" stroke-width="3" ${boundary ? 'stroke-dasharray="9 6"' : shortcut ? 'stroke-dasharray="2 7"' : ""} marker-end="url(#arrow)"/>`;
  }
  points.forEach(
    ([x, y], i) =>
      (svg += `<circle cx="${x}" cy="${y}" r="24" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5" class="${i === position ? "active-node" : ""}"/><text class="node-label" x="${x}" y="${y + 5 * labelUnits}" text-anchor="middle">${i === m ? "×" : i + 1}</text>`),
  );
  svg += `<text class="outside" x="550" y="${225 + 32 * labelUnits}" text-anchor="middle">Outside</text><text x="235" y="${225 - 8 * labelUnits}" text-anchor="middle">${p} phases</text><text class="outside" x="235" y="${225 + 16 * labelUnits}" text-anchor="middle">${m} vertices</text>`;
  $("graph").innerHTML = svg;
}
function render() {
  if (!rows.length) return;
  stop();
  position = -1;
  current = rows.find(
    (x) =>
      x.period === p &&
      x.boundary_weight === +$("boundary").value &&
      x.shortcut_weight === +$("shortcut").value,
  );
  const c = current;
  $("walk-status").textContent = "Static diagram";
  document
    .querySelectorAll("#periods button")
    .forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.p === p)));
  $("case-id").textContent = c.id + " · Volume " + c.volume;
  $("cut").textContent = c.boundary_weight * 2;
  $("jump").textContent = c.shortcut_weight;
  $("total").textContent = c.min_deletion;
  $("ratio").textContent = fmt(c.ratio);
  $("actual").textContent = fmt(c.deletion_ratio);
  $("printed").textContent = fmt(c.printed_upper);
  $("fixed").textContent = fmt(c.uniform_upper);
  $("verdict").textContent = c.printed_holds
    ? "Printed upper bound holds on this case."
    : "Printed upper bound underestimates the removal cost.";
  $("edges").innerHTML = c.receipt.length
    ? c.receipt
        .map(
          ([a, b, w, kind]) =>
            `<tr><td>${a + 1} → ${b + 1}</td><td>${w}</td><td>${kind === "boundary" ? "Boundary connection" : "Internal phase error"}</td></tr>`,
        )
        .join("")
    : '<tr><td colspan="3">No removal needed.</td></tr>';
  $("export-status").textContent = "";
  draw();
}
function step() {
  if (!current) return;
  position = (position + 1) % current.support.length;
  $("walk-status").textContent =
    "Cycle vertex " + (position + 1) + " of " + current.support.length;
  draw();
}
async function load() {
  stop();
  rows = [];
  current = null;
  available(false);
  $("loading").hidden = false;
  $("error").hidden = true;
  $("app").hidden = true;
  try {
    const response = await fetch("cases.json");
    if (!response.ok) throw Error(response.status);
    const next = await response.json();
    if (
      !Array.isArray(next) ||
      next.length !== 30 ||
      next.some(
        (x) =>
          !Array.isArray(x.edges) ||
          !Array.isArray(x.support) ||
          !Array.isArray(x.receipt) ||
          ![
            "ratio",
            "deletion_ratio",
            "printed_upper",
            "uniform_upper",
            "min_deletion",
            "volume",
          ].every((k) => Number.isFinite(x[k])),
      )
    )
      throw Error("Invalid saved evidence");
    rows = next;
    $("all-cases").innerHTML = rows
      .map(
        (c) =>
          `<tr><td>${c.id}</td><td>${c.period}</td><td>${c.boundary_weight} each way</td><td>${c.shortcut_weight}</td><td>${c.printed_holds ? "Yes" : "No"}</td><td>${c.uniform_holds ? "Yes" : "No"}</td></tr>`,
      )
      .join("");
    $("app").hidden = false;
    available(true);
    render();
  } catch (error) {
    rows = [];
    current = null;
    available(false);
    $("app").hidden = true;
    $("error-message").textContent =
      "Saved evidence could not load (" +
      error.message +
      "). The graph and export are unavailable; the study record remains readable.";
    $("error").hidden = false;
  } finally {
    $("loading").hidden = true;
  }
}
for (let n = 2; n <= 6; n++) {
  let b = document.createElement("button");
  b.type = "button";
  b.textContent = n;
  b.dataset.p = n;
  b.setAttribute("aria-label", "Period " + n);
  b.onclick = () => {
    p = n;
    render();
  };
  $("periods").append(b);
}
$("controls").onsubmit = (e) => e.preventDefault();
$("boundary").onchange = render;
$("shortcut").onchange = render;
$("step").onclick = () => {
  stop();
  step();
};
$("play").onclick = () => {
  if (!current) return;
  if (timer) {
    stop();
    return;
  }
  position = -1;
  step();
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let ticks = 1;
  $("play").textContent = "Stop trace";
  $("play").setAttribute("aria-pressed", "true");
  timer = setInterval(() => {
    step();
    ticks++;
    if (ticks >= current.support.length) {
      stop();
    }
  }, 650);
};
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
new IntersectionObserver((e) => {
  if (!e[0].isIntersecting) stop();
}).observe($("bench"));
$("note-form").onsubmit = (e) => {
  e.preventDefault();
  stop();
  saved = $("note").value;
  const ok = storage.set("cycle-receipt-note", saved);
  $("note-status").textContent = ok
    ? "Saved in this browser."
    : "Note kept in this tab. Export the receipt before closing or reloading; browser storage is unavailable.";
};
$("cancel").onclick = () => {
  stop();
  $("note").value = saved;
  $("note-status").textContent = "Unsaved changes discarded.";
};
$("export").onclick = () => {
  if (!current) return;
  stop();
  const content = {
    schema: "cycle-receipt-v1",
    source: "https://arxiv.org/abs/2607.11333v1",
    scope:
      "Authored fixed-support diagnostic; not a spectral theorem evaluation",
    case: current,
    note: saved,
  };
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(content, null, 2) + "\n"], {
      type: "application/json",
    }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "cycle-receipt-" + current.id + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  $("export-status").textContent =
    "Receipt download requested, including your saved note.";
};
$("retry").onclick = load;
function preference(id, cls, key) {
  const enabled = storage.get(key) === "true";
  document.body.classList.toggle(cls, enabled);
  $(id).setAttribute("aria-pressed", String(enabled));
  $(id).onclick = () => {
    const value = document.body.classList.toggle(cls);
    storage.set(key, String(value));
    $(id).setAttribute("aria-pressed", String(value));
    if (current) draw();
  };
}
preference("theme", "dark", "cycle-receipt-dark");
preference("font", "larger", "cycle-receipt-larger");
matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", stop);
new ResizeObserver(() => {
  if (current && !$("app").hidden) draw();
}).observe($("graph").parentElement);
loadNote();
load();
