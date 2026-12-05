// AEMET weather stations: list, map markers and a two-week record (7 days back, 7 days ahead).
// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.
import { historyUrl, summarizeHistory, madridToday } from './meteo.js';

const TTL = 60 * 60 * 1000; // one hour: the record is fetched at most once an hour per station

/** Reads a cached response from localStorage if it is fresh. */
function readCache(key) {
  try {
    const hit = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (hit && Date.now() - hit.t < TTL) return hit.data;
  } catch { /* storage unavailable */ }
  return null;
}

function writeCache(key, data) {
  try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), data })); } catch { /* full or blocked */ }
}

/** Two-week record for a station, cached for an hour so the free API is not overused. */
export async function fetchHistory(station) {
  const url = historyUrl(station);
  const key = `nivel:hist:${station.id}`;
  let data = readCache(key);
  if (!data) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`El servicio respondió ${res.status}.`);
    data = await res.json();
    writeCache(key, data);
  }
  return summarizeHistory(data, madridToday());
}

const f1 = (v) => (Number.isFinite(v) ? Math.round(v) : '—');
const fmm = (v) => (Number.isFinite(v) ? (v >= 10 ? Math.round(v) : v.toFixed(1).replace('.', ',')) : '—');
const dayLabel = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
};

/** Renders the record of `station` into `box`. */
export async function renderHistory(box, station) {
  box.hidden = false;
  box.setAttribute('aria-busy', 'true');
  box.querySelector('.st-title').textContent = `${station.name} · ${station.elevation.toLocaleString('es-ES')} m`;
  const status = box.querySelector('.st-status');
  status.textContent = 'Cargando el registro…';
  try {
    const rows = await fetchHistory(station);
    status.textContent = 'Últimos 7 días (estimación de Open-Meteo para el punto y la altitud de la estación) y previsión de los 7 siguientes.';
    box.querySelector('.st-chart').replaceChildren(historyChart(rows));
    const tb = box.querySelector('tbody');
    tb.replaceChildren(...rows.map((r) => {
      const tr = document.createElement('tr');
      if (r.today) tr.className = 'today';
      else if (!r.past) tr.className = 'next';
      for (const v of [dayLabel(r.date) + (r.today ? ' (hoy)' : ''), r.label, `${f1(r.tMax)}° / ${f1(r.tMin)}°`, `${fmm(r.rain)} mm`, `${f1(r.gust)} km/h`, `${f1(r.rhMin)}–${f1(r.rhMax)} %`]) {
        const td = document.createElement('td');
        td.textContent = v;
        tr.append(td);
      }
      return tr;
    }));
  } catch (e) {
    status.textContent = `No se pudo cargar el registro: ${e instanceof TypeError ? 'sin conexión con el servicio.' : e.message} Puedes ver los datos oficiales en AEMET.`;
  } finally {
    box.removeAttribute('aria-busy');
  }
}

/** Daily chart: max/min temperature lines and precipitation bars, with today marked. */
function historyChart(rows) {
  const ns = 'http://www.w3.org/2000/svg';
  const W = 720, H = 220, m = { l: 38, r: 42, t: 14, b: 34 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('role', 'img');
  const el = (tag, attrs, text) => {
    const e = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    svg.append(e);
    return e;
  };
  const temps = rows.flatMap((r) => [r.tMax, r.tMin]).filter(Number.isFinite);
  if (!temps.length) return svg;
  let lo = Math.floor(Math.min(...temps) / 5) * 5, hi = Math.ceil(Math.max(...temps) / 5) * 5;
  if (hi === lo) hi += 5;
  const maxRain = Math.max(10, ...rows.map((r) => r.rain ?? 0));
  const step = iw / rows.length;
  const x = (i) => m.l + step * (i + 0.5);
  const yT = (t) => m.t + ih - ((t - lo) / (hi - lo)) * ih;
  const yR = (v) => m.t + ih - (v / maxRain) * ih;
  for (let t = lo; t <= hi; t += 5) {
    el('line', { x1: m.l, x2: W - m.r, y1: yT(t), y2: yT(t), class: 'grid' });
    el('text', { x: m.l - 6, y: yT(t) + 4, class: 'ax', 'text-anchor': 'end' }, `${t}°`);
  }
  el('text', { x: W - m.r + 6, y: m.t + 8, class: 'ax' }, `${Math.round(maxRain)} mm`);
  const ti = rows.findIndex((r) => r.today);
  if (ti >= 0) {
    el('rect', { x: m.l + step * ti, y: m.t, width: W - m.r - (m.l + step * ti), height: ih, class: 'future' });
    el('text', { x: m.l + step * ti + 4, y: m.t + 12, class: 'ax' }, 'previsión →');
    el('text', { x: m.l + step * ti - 4, y: m.t + 12, class: 'ax', 'text-anchor': 'end' }, '← registro');
  }
  rows.forEach((r, i) => {
    if (r.rain > 0) el('rect', { x: x(i) - step * 0.3, y: yR(r.rain), width: step * 0.6, height: m.t + ih - yR(r.rain), class: 'bar' });
    el('text', { x: x(i), y: H - 12, class: 'ax', 'text-anchor': 'middle' }, dayLabel(r.date).replace('.', ''));
  });
  const line = (key, cls) => {
    const pts = rows.map((r, i) => (Number.isFinite(r[key]) ? `${x(i).toFixed(1)},${yT(r[key]).toFixed(1)}` : null)).filter(Boolean);
    el('polyline', { points: pts.join(' '), class: cls });
  };
  line('tMax', 'temp');
  line('tMin', 'tmin');
  el('title', {}, `Temperaturas de ${Math.round(Math.min(...temps))} a ${Math.round(Math.max(...temps))} °C en dos semanas.`);
  return svg;
}
