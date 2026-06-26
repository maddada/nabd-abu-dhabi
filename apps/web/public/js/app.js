// Interactive console: Leaflet map of Abu Dhabi + Nabd chat + 5 report lenses.
import { DISTRICTS, CITY_CENTER, REPORT_MODES, FLAG_META } from "../data/districts.js";
import { nabdReply, SUGGESTED } from "./nabd.js";

let map, markers = {}, activeDistrict = DISTRICTS[0], activeMode = "brief";

const ICONS = {
  brief: "M4 4h12v2H4zM4 8h12v2H4zM4 12h8v2H4z",
  pulse: "M3 12h3l2-6 3 12 2-7 1 1h3",
  deal: "M3 13l4-4 3 3 6-7M14 5h3v3",
  site: "M10 2a5 5 0 015 5c0 3.5-5 9-5 9S5 10.5 5 7a5 5 0 015-5zm0 3a2 2 0 100 4 2 2 0 000-4z",
  tradeoff: "M6 4v9a2 2 0 002 2h2M14 16V7a2 2 0 00-2-2h-2M4 6l2-2 2 2M16 14l-2 2-2-2",
};

export function initConsole() {
  buildMap();
  buildModeRail();
  buildChat();
  selectDistrict(DISTRICTS[0]);
}

function buildMap() {
  map = L.map("map", { zoomControl: false, attributionControl: false, scrollWheelZoom: false })
    .setView(CITY_CENTER, 11);
  L.control.zoom({ position: "bottomright" }).addTo(map);
  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", { maxZoom: 19 }).addTo(map);
  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_only_labels/{z}/{x}/{y}{r}.png", { maxZoom: 19, opacity: 0.7 }).addTo(map);

  DISTRICTS.forEach((d) => {
    const meta = FLAG_META[d.flag];
    // heat halo
    L.circle(d.coords, { radius: 2600, color: meta.color, weight: 0, fillColor: meta.color, fillOpacity: 0.12 }).addTo(map);
    const m = L.marker(d.coords, { icon: pulseIcon(meta.color) }).addTo(map);
    m.on("click", () => selectDistrict(d));
    m.bindTooltip(`${d.name} · ${meta.label}`, { direction: "top", offset: [0, -14], className: "nabd-tip" });
    markers[d.id] = m;
  });
}

function pulseIcon(color) {
  return L.divIcon({
    className: "",
    html: `<span class="map-pulse" style="--c:${color}"><span></span></span>`,
    iconSize: [26, 26], iconAnchor: [13, 13],
  });
}

function buildModeRail() {
  const rail = document.getElementById("mode-rail");
  rail.innerHTML = REPORT_MODES.map((m) => `
    <button class="mode-btn" data-mode="${m.id}" style="--accent:${m.accent}" aria-pressed="false">
      <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[m.icon]}"/></svg>
      <span class="mode-text"><b>${m.label}</b><small>${m.desc}</small></span>
    </button>`).join("");
  rail.querySelectorAll(".mode-btn").forEach((b) =>
    b.addEventListener("click", () => setMode(b.dataset.mode)));
}

function setMode(mode) {
  activeMode = mode;
  document.querySelectorAll(".mode-btn").forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.mode === mode));
  renderReport();
}

function selectDistrict(d) {
  activeDistrict = d;
  Object.entries(markers).forEach(([id, m]) =>
    m._icon?.classList.toggle("is-active", id === d.id));
  map.flyTo(d.coords, 12.4, { duration: 1.1 });
  renderSnapshot();
  renderReport();
  pushNabd(nabdReply("brief", d), true);
}

function renderSnapshot() {
  const d = activeDistrict, meta = FLAG_META[d.flag];
  const s = d.snapshot;
  document.getElementById("snapshot").innerHTML = `
    <div class="snap-head">
      <div><span class="snap-name">${d.name}</span><span class="flag-chip" style="--c:${meta.color}">${meta.label}</span></div>
    </div>
    <div class="snap-grid">
      ${snapCell("Population", s.population)}
      ${snapCell("Growth (3Y)", s.growth)}
      ${snapCell("Avg. Income", s.income)}
      ${snapCell("Development", s.development)}
    </div>`;
}
function snapCell(k, v) { return `<div class="snap-cell"><small>${k}</small><b>${v}</b></div>`; }

function bar(label, val, color) {
  return `<div class="sig"><span>${label}</span><div class="sig-track"><i style="width:${val}%;background:${color}"></i></div><em>${val}</em></div>`;
}

function renderReport() {
  const d = activeDistrict;
  const el = document.getElementById("report");
  let html = "";
  if (activeMode === "brief") {
    html = `<p class="report-lead">${d.brief.summary}</p>
      <h4>Top 3 actions</h4><ol class="actions">${d.brief.actions.map((a) => `<li>${a}</li>`).join("")}</ol>
      <h4>Key signals</h4>
      ${bar("Public need", d.signals.publicNeed, "#c084fc")}
      ${bar("Investment", d.signals.investment, "#38bdf8")}
      ${bar("Tradeoff complexity", d.signals.tradeoff, "#fbbf24")}`;
  } else if (activeMode === "pulse") {
    const p = d.pulse;
    html = `<p class="report-lead">Public-good lens — service demand, mobility and resident experience.</p>
      <div class="kv">${kv("Service demand", p.demand)}${kv("Amenity gap", p.amenityGap)}${kv("Resident experience", p.residentExp)}${kv("Mobility", p.mobility)}</div>
      ${bar("Service gap", d.signals.serviceGap, "#c084fc")}
      ${bar("Mobility coverage", d.signals.mobility, "#34d399")}`;
  } else if (activeMode === "deal") {
    const x = d.deal;
    html = `<p class="report-lead">Investment lens — yield, momentum and risk.</p>
      <div class="kv">${kv("10Y ROI", x.roi10y)}${kv("Indicative yield", x.yield)}${kv("Risk", x.risk)}${kv("Transaction momentum", x.txMomentum)}</div>
      ${bar("Investment opportunity", d.signals.investment, "#38bdf8")}`;
  } else if (activeMode === "site") {
    html = `<p class="report-lead">Land lens — simulated parcels ranked for public-benefit fit.</p>
      <div class="parcels">${d.parcels.map((p) => `
        <div class="parcel"><div class="parcel-id">${p.id}</div>
          <div class="parcel-main"><b>${p.use}</b><small>${p.area}</small></div>
          <div class="parcel-fit"><div class="ring" style="--v:${p.fit}"><span>${p.fit}</span></div><small>fit</small></div>
        </div>`).join("")}</div>
      <p class="note">Parcels are simulated dots tied to district data — not official cadastral geometry.</p>`;
  } else if (activeMode === "tradeoff") {
    const t = d.tradeoff;
    const rows = ["roi", "impact", "infra", "risk", "conf"];
    const labels = { roi: "ROI (10Y)", impact: "Resident impact", infra: "Infrastructure readiness", risk: "Risk level", conf: "Confidence" };
    html = `<p class="report-lead">Decision lens — comparing two options on five axes.</p>
      <table class="tradeoff"><thead><tr><th></th><th>${t.a.label}</th><th>${t.b.label}</th></tr></thead><tbody>
      ${rows.map((r) => `<tr><td>${labels[r]}</td><td>${rateCell(t.a[r])}</td><td>${rateCell(t.b[r])}</td></tr>`).join("")}
      </tbody></table>
      <div class="recommend"><svg viewBox="0 0 20 20" width="16" height="16" fill="#fbbf24"><path d="M10 1l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9 4.8 17.1l1-5.8L1.5 7.2l5.9-.9z"/></svg>
        <div><b>Nabd's recommendation</b><p>${d.recommendation}</p></div></div>`;
  }
  el.innerHTML = html;
  el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash");
}
function kv(k, v) { return `<div class="kv-cell"><small>${k}</small><b>${v}</b></div>`; }
function rateCell(v) {
  const hot = /high|very high|strong/i.test(v) && !/medium/i.test(v);
  const cls = /low|medium|moderate/i.test(v) ? "warn" : hot ? "good" : "";
  return `<span class="rate ${cls}">${v}</span>`;
}

/* ---------- Nabd chat ---------- */
function buildChat() {
  const chips = document.getElementById("suggested");
  chips.innerHTML = SUGGESTED.map((s) => `<button class="chip">${s}</button>`).join("");
  chips.querySelectorAll(".chip").forEach((c) =>
    c.addEventListener("click", () => ask(c.textContent)));

  const form = document.getElementById("chat-form");
  const input = document.getElementById("chat-input");
  form.addEventListener("submit", (e) => { e.preventDefault(); if (input.value.trim()) { ask(input.value.trim()); input.value = ""; } });
}

function ask(text) {
  pushUser(text);
  const reply = nabdReply(text, activeDistrict);
  // route to the matching report lens for visual coherence
  const route = { public: "pulse", invest: "deal", parcel: "site", compare: "tradeoff", brief: "brief" };
  const q = text.toLowerCase();
  if (/public|intervention|underserved/.test(q)) setMode("pulse");
  else if (/invest|deal|yield|roi/.test(q)) setMode("deal");
  else if (/parcel|site|land/.test(q)) setMode("site");
  else if (/compare|vs|tradeoff/.test(q)) setMode("tradeoff");
  else if (/brief|summary|executive/.test(q)) setMode("brief");
  setTimeout(() => pushNabd(reply), 420);
}

function pushUser(text) {
  const log = document.getElementById("chat-log");
  log.insertAdjacentHTML("beforeend", `<div class="msg user"><div class="bubble">${escapeHtml(text)}</div></div>`);
  log.scrollTop = log.scrollHeight;
}
function pushNabd(reply, replace = false) {
  const log = document.getElementById("chat-log");
  if (replace) log.innerHTML = "";
  const list = reply.list?.length ? `<ul>${reply.list.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>` : "";
  log.insertAdjacentHTML("beforeend", `
    <div class="msg nabd"><div class="ava"></div>
      <div class="bubble"><strong>${escapeHtml(reply.title)}</strong><p>${escapeHtml(reply.body)}</p>${list}</div></div>`);
  log.scrollTop = log.scrollHeight;
}
function escapeHtml(s) { return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
