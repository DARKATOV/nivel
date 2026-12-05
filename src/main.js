// Hash router: #/ · #/parque/:id[/section] · #/acerca
// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.
import { PARKS, byId } from './data/parks.js';
import { homeView, parkView, aboutView, parkPoints, datasetPoints } from './views.js';
import { createMap, setBase, flyTo, addPoint, setKindVisible, openPoint, TILE_TEMPLATES } from './map.js';
import { renderForecast, wireCalculator } from './weather.js';
import { renderHistory } from './stations.js';
import { loadDatasets } from './datasets.js';
import { registerServiceWorker, saveArea, boundsOf, usedMB } from './offline.js';

const app = document.getElementById('app');
let map = null;
let currentPage = '';
let routeToken = 0;
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

async function route() {
  const token = ++routeToken;
  const [, page = '', id, section] = location.hash.split('/');
  const key = `${page}/${id ?? ''}`;
  if (key === currentPage && section) {
    document.getElementById(section)?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
    return;
  }
  currentPage = key;
  map?.remove();
  map = null;
  if (page === 'parque' && byId(id)) {
    const p = byId(id);
    const ds = await loadDatasets(p.id);
    if (token !== routeToken) return;
    showPark(p, ds, section);
  } else if (page === 'acerca') {
    app.innerHTML = aboutView();
    document.title = 'Sobre Nivel';
  } else showHome();
  if (!section) window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

function showHome() {
  document.title = 'Nivel · Parques nacionales de España';
  app.innerHTML = homeView();
  map = createMap(document.getElementById('map'), {
    center: [39.6, -3.9], zoom: 4.9, pitch: 35, bearing: 0,
    points: PARKS.map((p) => ({ name: p.name, kind: 'parque', lat: p.center[0], lon: p.center[1], note: `${p.region} · ${p.year}`, href: `#/parque/${p.id}` })),
  });
}

function showPark(p, ds, section) {
  document.title = `${p.name} · Nivel`;
  app.innerHTML = parkView(p, ds);
  const points = parkPoints(p);
  const extra = datasetPoints(ds);
  const wx = document.getElementById('wx');
  const select = document.getElementById('wx-point');
  const stPanel = document.getElementById('st-panel');
  const forecast = (i) => {
    select.value = String(i);
    renderForecast(wx, points[i]);
  };
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
  const onWeather = (pt) => {
    if (pt.station) {
      renderHistory(stPanel, pt.station);
      scrollTo('st-panel');
      return;
    }
    forecast(points.indexOf(pt));
    scrollTo('tiempo');
  };
  map = createMap(document.getElementById('map'), { center: p.center, zoom: p.zoom, points, onWeather });
  for (const pt of extra) addPoint(map, pt, pt.kind === 'estacion' ? onWeather : undefined);

  document.querySelectorAll('input[name=base]').forEach((r) => r.addEventListener('change', () => setBase(map, r.value)));
  document.querySelectorAll('input[name=layer]').forEach((c) => {
    c.addEventListener('change', () => {
      setKindVisible(map, c.value, c.checked);
      if (c.value === 'lago') for (const k of ['pueblo', 'cumbre', 'ruta']) setKindVisible(map, k, c.checked);
    });
  });
  select.addEventListener('change', () => {
    const pt = points[Number(select.value)];
    renderForecast(wx, pt);
    flyTo(map, pt, pt.kind === 'parque' ? p.zoom : 13);
  });
  forecast(0);

  // Stations: two-week record and "see on the map".
  const stations = ds.estaciones?.stations ?? [];
  app.querySelectorAll('[data-station]').forEach((b) => b.addEventListener('click', () => {
    renderHistory(stPanel, stations[Number(b.dataset.station)]);
    stPanel.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'nearest' });
  }));
  app.querySelectorAll('[data-station-map]').forEach((b) => b.addEventListener('click', () => {
    const s = stations[Number(b.dataset.stationMap)];
    const box = document.querySelector('input[name=layer][value=estacion]');
    if (box && !box.checked) { box.checked = true; setKindVisible(map, 'estacion', true); }
    scrollTo('mapa');
    flyTo(map, s, 13);
    map?.once('moveend', () => openPoint(map, s));
  }));

  wireCarousels();
  wireTrailFilters();
  loadFaunaPhotos();
  wireOffline(p, [...points, ...extra]);

  const calc = wireCalculator(document.getElementById('calc-form'), document.getElementById('calc-out'));
  document.getElementById('calc-fill').addEventListener('click', () => {
    const now = JSON.parse(wx.dataset.now || '{}');
    if (!Number.isFinite(now.temp)) return;
    const f = document.getElementById('calc-form');
    f.t.value = now.temp.toFixed(1).replace('.', ',');
    f.rh.value = String(Math.round(now.rh));
    f.wind.value = String(Math.round(now.wind));
    if (wx.dataset.elev) f.from.value = String(Math.round(Number(wx.dataset.elev)));
    calc.run();
  });
  if (section) requestAnimationFrame(() => document.getElementById(section)?.scrollIntoView());
}

function wireCarousels() {
  app.querySelectorAll('[data-carousel]').forEach((c) => {
    const track = c.querySelector('.car-track');
    c.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => {
      track.scrollBy({ left: Number(b.dataset.dir) * track.clientWidth * 0.85, behavior: reduced() ? 'auto' : 'smooth' });
    }));
  });
}

function wireTrailFilters() {
  const box = document.querySelector('#senderos .filters');
  if (!box) return;
  box.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    box.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    document.querySelectorAll('#car-senderos > li').forEach((li) => { li.hidden = Boolean(b.dataset.level) && li.dataset.level !== b.dataset.level; });
    document.getElementById('car-senderos').scrollLeft = 0;
  });
}

/** Fauna photos: the lead image of each species' Wikipedia article (Wikimedia Commons), loaded when visible. */
function loadFaunaPhotos() {
  const figs = [...document.querySelectorAll('.sp-photo[data-wiki]')];
  if (!figs.length) return;
  const load = async (fig) => {
    try {
      const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(fig.dataset.wiki)}`);
      const j = await res.json();
      const src = j.thumbnail?.source;
      if (!src) return;
      const img = new Image();
      img.alt = fig.closest('.sp').querySelector('h3').textContent;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = src;
      fig.querySelector('.ph').replaceWith(img);
      const file = src.match(/\/commons\/thumb\/[0-9a-f]\/[0-9a-f]{2}\/([^/]+)\//)?.[1];
      const credit = fig.querySelector('.credit');
      const a = document.createElement('a');
      a.href = file ? `https://commons.wikimedia.org/wiki/File:${file}` : j.content_urls?.desktop?.page ?? '#';
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = 'Foto: Wikimedia Commons (autoría y licencia)';
      credit.replaceChildren(a);
    } catch { /* offline: keep the placeholder */ }
  };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { io.unobserve(e.target); load(e.target); }
  }, { rootMargin: '400px' }) : null;
  figs.forEach((f) => (io ? io.observe(f) : load(f)));
}

function wireOffline(p, allPoints) {
  const btn = document.getElementById('off-save');
  if (!btn) return;
  const cancel = document.getElementById('off-cancel');
  const bar = document.getElementById('off-progress');
  const status = document.getElementById('off-status');
  let ctrl = null;
  usedMB().then((mb) => { if (mb) status.textContent = `Nivel ocupa ahora ${mb} MB en este dispositivo.`; });
  cancel.addEventListener('click', () => ctrl?.abort());
  btn.addEventListener('click', async () => {
    const layers = [...document.querySelectorAll('input[name=off]:checked')].map((c) => c.value);
    if (!layers.length) { status.textContent = 'Elige al menos un mapa.'; return; }
    ctrl = new AbortController();
    btn.disabled = true;
    cancel.hidden = false;
    bar.hidden = false;
    status.textContent = 'Guardando…';
    try {
      const inPark = allPoints.filter((pt) => Math.abs(pt.lat - p.center[0]) < 0.25 && Math.abs(pt.lon - p.center[1]) < 0.35);
      const r = await saveArea({
        parkId: p.id, bounds: boundsOf(inPark), templates: layers.map((l) => TILE_TEMPLATES[l]), demTemplate: TILE_TEMPLATES.dem,
        signal: ctrl.signal, onProgress: (d, t) => { bar.max = t; bar.value = d; status.textContent = `Guardando el mapa: ${d} de ${t} teselas.`; },
      });
      const mb = await usedMB();
      status.textContent = r.cancelled ? 'Descarga cancelada. Lo ya guardado se conserva.'
        : `Listo: el parque está guardado${r.failed ? ` (${r.failed} teselas no se pudieron bajar; vuelve a intentarlo con buena conexión)` : ''}.${mb ? ` Nivel ocupa ${mb} MB.` : ''} Abre esta misma dirección sin cobertura.`;
    } catch (e) {
      status.textContent = e.message;
    } finally {
      btn.disabled = false;
      cancel.hidden = true;
    }
  });
}

registerServiceWorker();
window.addEventListener('hashchange', route);
route();
