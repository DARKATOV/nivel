// Forecast panel and mountain calculator UI.
// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.
import { forecastUrl, summarize, mountainEstimate, describe } from './meteo.js';
import { AEMET_MOUNTAIN } from './links.js';

const cache = new Map();

export async function fetchForecast(point) {
  const url = forecastUrl(point);
  if (cache.has(url)) return cache.get(url);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`El servicio del tiempo respondió ${res.status}.`);
  const out = summarize(await res.json());
  cache.set(url, out);
  return out;
}

const r1 = (v) => (Number.isFinite(v) ? Math.round(v) : '—');
const dayLabel = (iso, i) => {
  if (i === 0) return 'Hoy';
  if (i === 1) return 'Mañana';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
};

/** Renders the forecast for `point` into `box`. */
export async function renderForecast(box, point) {
  box.setAttribute('aria-busy', 'true');
  box.querySelector('.wx-status').textContent = `Consultando el tiempo en ${point.name}…`;
  try {
    const f = await fetchForecast(point);
    box.querySelector('.wx-status').textContent = `${point.name}${f.elevation ? `, a ${Math.round(f.elevation).toLocaleString('es-ES')} m` : ''}. Previsión de Open-Meteo, actualizada cada hora.`;
    renderWarnings(box.querySelector('.wx-warn'), f.warnings);
    renderDays(box.querySelector('.wx-days'), f.days);
    box.querySelector('.wx-chart').replaceChildren(chart(f.hours));
    box.dataset.now = JSON.stringify(f.hours[0] ?? {});
    box.dataset.elev = String(f.elevation ?? '');
    box.dispatchEvent(new CustomEvent('forecast', { detail: { point, now: f.hours[0], elevation: f.elevation } }));
  } catch (e) {
    const why = e instanceof TypeError ? 'no hay conexión con el servicio del tiempo.' : e.message;
    box.querySelector('.wx-status').textContent = `No se pudo cargar la previsión: ${why} Consulta la predicción de montaña de AEMET.`;
  } finally {
    box.removeAttribute('aria-busy');
  }
}

function renderWarnings(ul, warnings) {
  ul.replaceChildren();
  if (!warnings.length) {
    const li = document.createElement('li');
    li.className = 'ok';
    li.textContent = 'Sin avisos para los próximos días según la previsión. Aun así, en montaña el tiempo cambia rápido.';
    ul.append(li);
    return;
  }
  for (const w of warnings) {
    const li = document.createElement('li');
    li.className = w.level;
    li.textContent = w.text;
    ul.append(li);
  }
}

function renderDays(ol, days) {
  ol.replaceChildren();
  days.forEach((d, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<b class="d"></b>${icon(d.icon)}<span class="lbl"></span><span class="t"><strong></strong> / <span></span></span><span class="rain" title="Probabilidad de lluvia"></span><span class="rh" title="Humedad relativa mínima y máxima"></span><span class="gust" title="Racha máxima"></span>`;
    li.querySelector('.d').textContent = dayLabel(d.date, i);
    li.querySelector('.lbl').textContent = d.label;
    li.querySelector('.t strong').textContent = `${r1(d.tMax)}°`;
    li.querySelector('.t span').textContent = `${r1(d.tMin)}°`;
    li.querySelector('.rain').textContent = `Lluvia ${r1(d.rainProb)} %`;
    li.querySelector('.rh').textContent = `Humedad ${r1(d.rhMin)}–${r1(d.rhMax)} %`;
    li.querySelector('.gust').textContent = `Rachas ${r1(d.gust)} km/h`;
    ol.append(li);
  });
}

const ICONS = {
  sol: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  'nube-sol': '<circle cx="8" cy="8" r="3.5"/><path d="M8 1.5v1.5M1.5 8H3M3.4 3.4l1 1M12.6 3.4l-1 1"/><path d="M7 20h10a4 4 0 0 0 0-8 6 6 0 0 0-11.3 2A3 3 0 0 0 7 20z"/>',
  nube: '<path d="M6 19h11a4.5 4.5 0 0 0 0-9 6.5 6.5 0 0 0-12.4 2.3A3.4 3.4 0 0 0 6 19z"/>',
  lluvia: '<path d="M6 15h11a4 4 0 0 0 0-8 6 6 0 0 0-11.4 2A3 3 0 0 0 6 15z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
  nieve: '<path d="M6 14h11a4 4 0 0 0 0-8 6 6 0 0 0-11.4 2A3 3 0 0 0 6 14z"/><path d="M8 18h.01M12 20h.01M16 18h.01M10 22h.01M14 22h.01"/>',
  tormenta: '<path d="M6 14h11a4 4 0 0 0 0-8 6 6 0 0 0-11.4 2A3 3 0 0 0 6 14z"/><path d="M12 14l-2 4h4l-2 4"/>',
  niebla: '<path d="M4 9h16M2 13h20M4 17h16"/>',
};
const icon = (kind) => `<svg class="ico ico-${kind}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[kind] ?? ICONS.nube}</svg>`;

/** 48-hour SVG chart: temperature line, rain probability bars and humidity line. */
export function chart(hours) {
  const W = 720, H = 220, m = { l: 38, r: 38, t: 14, b: 30 };
  const iw = W - m.l - m.r, ih = H - m.t - m.b;
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('role', 'img');
  if (!hours.length) return svg;
  const temps = hours.map((h) => h.temp).filter(Number.isFinite);
  let lo = Math.floor(Math.min(...temps) / 5) * 5, hi = Math.ceil(Math.max(...temps) / 5) * 5;
  if (hi === lo) hi += 5;
  const x = (i) => m.l + (i / (hours.length - 1)) * iw;
  const yT = (t) => m.t + ih - ((t - lo) / (hi - lo)) * ih;
  const yP = (p) => m.t + ih - (p / 100) * ih;
  const el = (tag, attrs, text) => {
    const e = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (text !== undefined) e.textContent = text;
    svg.append(e);
    return e;
  };
  for (let t = lo; t <= hi; t += 5) {
    el('line', { x1: m.l, x2: W - m.r, y1: yT(t), y2: yT(t), class: 'grid' });
    el('text', { x: m.l - 6, y: yT(t) + 4, class: 'ax', 'text-anchor': 'end' }, `${t}°`);
  }
  for (const p of [0, 50, 100]) el('text', { x: W - m.r + 6, y: yP(p) + 4, class: 'ax' }, `${p}%`);
  const bw = Math.max(1, iw / hours.length - 2);
  hours.forEach((h, i) => {
    if (h.rainProb > 0) el('rect', { x: x(i) - bw / 2, y: yP(h.rainProb), width: bw, height: m.t + ih - yP(h.rainProb), class: 'bar' });
    const hr = new Date(h.time).getHours();
    if (hr === 0 || i === 0) {
      el('line', { x1: x(i), x2: x(i), y1: m.t, y2: m.t + ih, class: 'day' });
      el('text', { x: x(i) + 4, y: H - 10, class: 'ax' }, new Date(h.time).toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }));
    } else if (hr % 6 === 0) el('text', { x: x(i), y: H - 10, class: 'ax', 'text-anchor': 'middle' }, `${hr}h`);
  });
  const path = (fn, cls) => el('path', { d: hours.map((h, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${fn(h).toFixed(1)}`).join(''), class: cls });
  path((h) => yP(h.rh), 'rh');
  path((h) => yT(h.temp), 'temp');
  el('title', {}, `Próximas 48 horas: temperatura entre ${Math.round(Math.min(...temps))} y ${Math.round(Math.max(...temps))} °C, probabilidad de lluvia máxima ${Math.max(...hours.map((h) => h.rainProb ?? 0))} %.`);
  return svg;
}

/** Mountain calculator: wires the form in `form` and writes results into `out`. */
export function wireCalculator(form, out) {
  const num = (name) => Number(String(form[name].value).replace(',', '.'));
  const run = () => {
    const v = { t: num('t'), rh: num('rh'), wind: num('wind'), fromM: num('from'), toM: num('to') };
    if (Object.values(v).some((n) => !Number.isFinite(n)) || v.rh <= 0 || v.rh > 100) {
      out.innerHTML = '<p class="err">Revisa los datos: la humedad va de 1 a 100 % y el resto son números.</p>';
      return;
    }
    const e = mountainEstimate(v);
    const rows = [
      ['Punto de rocío donde mides', `${e.dewPoint.toFixed(1)} °C`],
      [`Temperatura estimada a ${v.toM.toLocaleString('es-ES')} m`, `${e.temp.toFixed(1)} °C`],
      ['Humedad estimada allí', `${Math.round(e.humidity)} %`],
      ['Sensación térmica allí', `${e.feelsLike.toFixed(1)} °C`],
      ['Cota de 0 °C (hielo y nieve)', `${Math.round(e.freezingLevel).toLocaleString('es-ES')} m`],
      ['Base de las nubes', `${Math.round(e.cloudBaseM).toLocaleString('es-ES')} m`],
    ];
    out.innerHTML = '<dl class="calc-out"></dl><p class="calc-verdict"></p>';
    const dl = out.querySelector('dl');
    for (const [k, val] of rows) {
      const dt = document.createElement('dt');
      dt.textContent = k;
      const dd = document.createElement('dd');
      dd.textContent = val;
      dl.append(dt, dd);
    }
    const verdict = [];
    verdict.push(e.inCloud ? `Es probable que a ${v.toM.toLocaleString('es-ES')} m estés dentro de la nube: poca visibilidad, lleva GPS y no salgas del sendero.` : `A ${v.toM.toLocaleString('es-ES')} m quedarías por debajo de la base de las nubes estimada (${Math.round(e.cloudBaseM).toLocaleString('es-ES')} m): si hay nubes, deberían quedar por encima de ti.`);
    if (e.temp <= 0) verdict.push('Habrá temperaturas bajo cero: valora crampones y ropa de abrigo.');
    if (e.feelsLike < e.temp - 3) verdict.push('El viento hará que la sensación sea bastante más fría.');
    out.querySelector('.calc-verdict').textContent = verdict.join(' ');
  };
  form.addEventListener('input', run);
  form.addEventListener('submit', (ev) => { ev.preventDefault(); run(); });
  run();
  return { run };
}

export { describe, AEMET_MOUNTAIN };
