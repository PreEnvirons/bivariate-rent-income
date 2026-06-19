/**
 * app.js — Visor bivariado SERPAVI × ADRH (Balears / Canarias).
 * Leaflet + GeoJSON por área. Leyenda bivariada clicable y tooltips.
 */

const BIV_COLORS = {
  "1-1": "#e8e8e8", "2-1": "#ace4e4", "3-1": "#5ac8c8",
  "1-2": "#dfb0d6", "2-2": "#a5b3cc", "3-2": "#5698b9",
  "1-3": "#be64ac", "2-3": "#8c62aa", "3-3": "#3b4994",
};
const GRIS_NA = "#cccccc";
const TERCIL_LBL = { 1: "bajo", 2: "medio", 3: "alto" };

const AREAS = {
  balears:    { name: "Illes Balears" },
  laspalmas:  { name: "Las Palmas" },
  sctenerife: { name: "Santa Cruz de Tenerife" },
};

const TILE_URL = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
const TILE_OPT = {
  attribution: '&copy; <a href="https://carto.com/">CartoDB</a> &copy; ' +
               '<a href="https://www.openstreetmap.org/copyright">OSM</a>',
  maxZoom: 19,
};

let map, layer, legendCtrl, legendEl;
let activeClass = null;          // clase resaltada (o null)
const cache = {};                // id → GeoJSON
let meta = null;

// ── Arranque ────────────────────────────────────────────────────────────────
init();

async function init() {
  map = L.map("map", { zoomControl: true });
  L.tileLayer(TILE_URL, TILE_OPT).addTo(map);

  try { meta = await (await fetch("data/meta.json")).json(); } catch (_) {}
  if (meta) {
    document.getElementById("breaks-note").innerHTML =
      `Cortes (terciles España): alquiler ${meta.breaks.alquiler[0]} / ${meta.breaks.alquiler[1]} €/m²·mes · ` +
      `renta ${fmtEur(meta.breaks.renta[0])} / ${fmtEur(meta.breaks.renta[1])} €.`;
  }

  addLegend();

  const sel = document.getElementById("area-select");
  sel.addEventListener("change", () => loadArea(sel.value));
  await loadArea(sel.value);
}

// ── Carga de área ─────────────────────────────────────────────────────────────
async function loadArea(id) {
  if (!cache[id]) {
    cache[id] = await (await fetch(`data/${id}.geojson`)).json();
  }
  const gj = cache[id];

  if (layer) { map.removeLayer(layer); layer = null; }
  activeClass = null;

  layer = L.geoJSON(gj, {
    style: styleFeature,
    onEachFeature: bindTip,
  }).addTo(map);

  // Encuadre robusto: el contenedor puede no tener tamaño aún al cargar.
  const bounds = layer.getBounds().pad(0.05);
  const fit = () => { map.invalidateSize(false); map.fitBounds(bounds); };
  fit();
  requestAnimationFrame(fit);
  setTimeout(fit, 200);

  applyFilter();
  updateInfo(id, gj);
}

function styleFeature(f) {
  return {
    fillColor: f.properties.fill_col || GRIS_NA,
    fillOpacity: 0.85,
    color: "#ffffff",
    weight: 0.3,
  };
}

function bindTip(f, lyr) {
  const p = f.properties;
  const muni = (p.municipio || "").replace(/^\d+\s*/, "");
  let body;
  if (p.bi_class) {
    body =
      `<b>${muni}</b><br>` +
      `Alquiler: <b>${p.alquiler}</b> €/m²·mes <span class="tip-muted">(${TERCIL_LBL[p.ca]})</span><br>` +
      `Renta/persona: <b>${fmtEur(p.renta_eur)}</b> € <span class="tip-muted">(${TERCIL_LBL[p.cr]})</span><br>` +
      `<span class="tip-muted">Clase ${p.bi_class} · sec. ${p.cusec}</span>`;
  } else {
    body =
      `<b>${muni}</b><br>` +
      `<span class="tip-muted">Sin dato de alquiler (supresión SERPAVI)</span><br>` +
      (p.renta_eur ? `Renta/persona: <b>${fmtEur(p.renta_eur)}</b> €<br>` : "") +
      `<span class="tip-muted">sec. ${p.cusec}</span>`;
  }
  lyr.bindTooltip(body, { sticky: true, className: "secc-tip" });
}

// ── Filtro por clase (clic en leyenda) ────────────────────────────────────────
function applyFilter() {
  if (!layer) return;
  layer.eachLayer((sub) => {
    const cls = sub.feature.properties.bi_class;
    const match = activeClass === null || cls === activeClass;
    sub.setStyle({ fillOpacity: match ? 0.85 : 0.1 });
  });
  if (legendEl) syncLegend();
}

// ── Leyenda bivariada ──────────────────────────────────────────────────────────
function addLegend() {
  legendCtrl = L.control({ position: "bottomright" });
  legendCtrl.onAdd = () => {
    const div = L.DomUtil.create("div", "biv-legend-control");
    let cells = "";
    // filas de arriba (renta 3) a abajo (renta 1)
    for (let y = 3; y >= 1; y--) {
      for (let x = 1; x <= 3; x++) {
        const cls = `${x}-${y}`;
        cells += `<div class="biv-cell" data-cls="${cls}" title="alquiler ${TERCIL_LBL[x]} · renta ${TERCIL_LBL[y]}" style="background:${BIV_COLORS[cls]}"></div>`;
      }
    }
    div.innerHTML =
      `<div class="biv-legend-title">Alquiler × renta</div>` +
      `<div class="biv-grid-wrap">` +
        `<div class="biv-yaxis">Mayor renta →</div>` +
        `<div class="biv-grid">${cells}</div>` +
      `</div>` +
      `<div class="biv-xaxis">Mayor alquiler →</div>` +
      `<button class="biv-reset" type="button">limpiar selección</button>`;

    L.DomEvent.disableClickPropagation(div);
    div.querySelectorAll(".biv-cell").forEach((c) => {
      c.addEventListener("click", () => {
        const cls = c.dataset.cls;
        activeClass = activeClass === cls ? null : cls;
        applyFilter();
      });
    });
    div.querySelector(".biv-reset").addEventListener("click", () => {
      activeClass = null; applyFilter();
    });
    legendEl = div;
    return div;
  };
  legendCtrl.addTo(map);
}

function syncLegend() {
  legendEl.querySelectorAll(".biv-cell").forEach((c) => {
    c.classList.toggle("active", activeClass === c.dataset.cls);
    c.classList.toggle("dimmed", activeClass !== null && activeClass !== c.dataset.cls);
  });
}

// ── Panel de info ──────────────────────────────────────────────────────────────
function updateInfo(id, gj) {
  const feats = gj.features;
  const conClase = feats.filter((f) => f.properties.bi_class);
  const sinDato = feats.length - conClase.length;
  const alqs = conClase.map((f) => f.properties.alquiler).filter((v) => v != null);
  const rens = feats.map((f) => f.properties.renta_eur).filter((v) => v != null);
  const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

  document.getElementById("area-info").innerHTML =
    `<h3>${AREAS[id].name}</h3>` +
    `<div class="metric"><span>Secciones</span><b>${feats.length}</b></div>` +
    `<div class="metric"><span>Con alquiler</span><b>${conClase.length}</b></div>` +
    `<div class="metric"><span>Sin dato (gris)</span><b>${sinDato}</b></div>` +
    `<div class="metric"><span>Alquiler mediano</span><b>${med(alqs)} €/m²·mes</b></div>` +
    `<div class="metric"><span>Renta mediana</span><b>${fmtEur(med(rens))} €</b></div>`;
}

// ── Utils ──────────────────────────────────────────────────────────────────────
function fmtEur(v) {
  return v == null ? "—" : v.toLocaleString("es-ES");
}
