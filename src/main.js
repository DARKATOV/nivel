// Hash router: #/ · #/parque/:id[/section] · #/acerca
// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.
import { PARKS, byId } from './data/parks.js';
import { homeView, parkView, aboutView, parkPoints } from './views.js';
import { createMap, setBase, flyTo } from './map.js';
import { renderForecast, wireCalculator } from './weather.js';

const app = document.getElementById('app');
let map = null;
let currentPage = '';

function route() {
  const [, page = '', id, section] = location.hash.split('/');
  const key = `${page}/${id ?? ''}`;
  if (key === currentPage && section) {
    document.getElementById(section)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    return;
  }
  currentPage = key;
  map?.remove();
  map = null;
  if (page === 'parque' && byId(id)) showPark(byId(id), section);
  else if (page === 'acerca') {
    app.innerHTML = aboutView();
    document.title = 'Sobre Vereda';
  } else showHome();
  if (!section) window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}

function showHome() {
  document.title = 'Vereda · Parques nacionales de España';
  app.innerHTML = homeView();
  map = createMap(document.getElementById('map'), {
    center: [39.6, -3.9], zoom: 4.9, pitch: 35, bearing: 0,
    points: PARKS.map((p) => ({ name: p.name, kind: 'parque', lat: p.center[0], lon: p.center[1], note: `${p.region} · ${p.year}`, href: `#/parque/${p.id}` })),
  });
}

function showPark(p, section) {
  document.title = `${p.name} · Vereda`;
  app.innerHTML = parkView(p);
  const points = parkPoints(p);
  const wx = document.getElementById('wx');
  const select = document.getElementById('wx-point');
  const forecast = (i) => {
    select.value = String(i);
    renderForecast(wx, points[i]);
  };
  map = createMap(document.getElementById('map'), {
    center: p.center, zoom: p.zoom, points,
    onWeather: (pt) => {
      forecast(points.indexOf(pt));
      document.getElementById('tiempo').scrollIntoView({ behavior: 'smooth' });
    },
  });
  document.querySelectorAll('input[name=base]').forEach((r) => r.addEventListener('change', () => setBase(map, r.value)));
  select.addEventListener('change', () => {
    const pt = points[Number(select.value)];
    renderForecast(wx, pt);
    flyTo(map, pt, pt.kind === 'parque' ? p.zoom : 13);
  });
  forecast(0);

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

window.addEventListener('hashchange', route);
route();
