// Park sections built from the JSON datasets: stations, trails, Wikiloc, fauna, safety network, maps and tourism.
// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.
import { googleMapsUrl, googleDirectionsUrl, wikilocUrl, wikilocTrailUrl, aemetStationUrl, telHref } from './links.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ext = (url, label, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`;
const tel = (phone) => `<a href="${telHref(phone)}">${esc(phone)}</a>`;
const fmtKm = (km) => `${km.toLocaleString('es-ES', { maximumFractionDigits: 1 })} km`;

/** A horizontal carousel with previous/next buttons (wired in main.js). */
function carousel(id, label, items) {
  return `
  <div class="carousel" data-carousel>
    <div class="car-nav">
      <button type="button" data-dir="-1" aria-controls="${id}" aria-label="Anteriores ${esc(label)}">‹</button>
      <button type="button" data-dir="1" aria-controls="${id}" aria-label="Siguientes ${esc(label)}">›</button>
    </div>
    <ul class="car-track" id="${id}" tabindex="0" aria-label="${esc(label)}">${items.join('')}</ul>
  </div>`;
}

export function stationsSection(ds) {
  if (!ds) return '';
  return `
  <section id="estaciones" class="wrap" aria-labelledby="st-h">
    <h2 id="st-h">Estaciones meteorológicas</h2>
    <p class="lead">Las ${ds.stations.length} estaciones automáticas de AEMET en el parque y su entorno, también en el mapa. Abre el registro para ver los últimos 7 días y los 7 siguientes, o los datos oficiales medidos en AEMET.</p>
    <ul class="stations">${ds.stations.map((s, i) => `
      <li>
        <p class="st-kind">AEMET · ${esc(s.id)}${s.inPark ? ' · <span class="tag">en el parque</span>' : ''}</p>
        <h3>${esc(s.name)}</h3>
        <p class="st-meta"><b>${s.elevation.toLocaleString('es-ES')} m</b> · ${esc(s.municipality)}</p>
        <div class="st-actions">
          <button type="button" data-station="${i}">Registro de 2 semanas</button>
          <button type="button" class="ghost" data-station-map="${i}">Ver en el mapa</button>
        </div>
        <p class="st-links">${ext(aemetStationUrl(s), 'Últimas 24 h en AEMET')} · ${ext(aemetStationUrl(s, true), 'Últimos 7 días en AEMET')}</p>
      </li>`).join('')}
    </ul>
    <div class="st-panel" id="st-panel" hidden aria-live="polite">
      <h3 class="st-title"></h3>
      <p class="st-status small"></p>
      <figure class="wx-chart-box"><div class="st-chart wx-chart"></div>
        <figcaption><span class="k-temp">Máxima</span><span class="k-tmin">Mínima</span><span class="k-rain">Precipitación</span></figcaption>
      </figure>
      <div class="tbl"><table class="refuges st-table"><thead><tr><th scope="col">Día</th><th scope="col">Cielo</th><th scope="col">Máx. / mín.</th><th scope="col">Lluvia</th><th scope="col">Racha</th><th scope="col">Humedad</th></tr></thead><tbody></tbody></table></div>
      <p class="small">El registro se pide una sola vez por hora y estación, y como mucho dos semanas, para no agotar el servicio gratuito. Las medidas oficiales de la estación están en AEMET.</p>
    </div>
  </section>`;
}

export function trailsSection(ds) {
  if (!ds) return '';
  const items = ds.trails.map((t) => `
    <li class="card trail lvl-${esc(t.level)}" data-level="${esc(t.level)}">
      <p class="code">${esc(t.code)}</p>
      <h3>${esc(t.name)}</h3>
      <p class="chip lvl">${esc(ds.levels[t.level] ?? t.level)}</p>
      <dl>
        <div><dt>Distancia</dt><dd>${esc(t.length)}</dd></div>
        ${t.ascent ? `<div><dt>Desnivel</dt><dd>${esc(t.ascent)}</dd></div>` : ''}
        <div><dt>Duración</dt><dd>${esc(t.duration)}</dd></div>
        <div><dt>Dificultad</dt><dd>${esc(t.difficulty)}</dd></div>
      </dl>
      ${t.check ? `<p class="small warn-text">${esc(t.check)}</p>` : ''}
      <p class="card-links">${ext(ds.baseUrl + t.page, 'Ficha oficial')}${t.start ? ` ${ext(wikilocUrl(t.start.lat, t.start.lon, 3), 'Wikiloc en el inicio')} ${ext(googleDirectionsUrl(t.start.lat, t.start.lon), `Cómo llegar a ${esc(t.start.name)}`)}` : ''}</p>
    </li>`);
  const levels = Object.keys(ds.levels).filter((l) => ds.trails.some((t) => t.level === l));
  return `
  <section id="senderos" class="wrap" aria-labelledby="tr-h">
    <h2 id="tr-h">Senderos oficiales del parque</h2>
    <p class="lead">Los ${ds.trails.length} itinerarios señalizados por el parque, con su código, dificultad, distancia, desnivel y duración tal como los publica la Red de Parques Nacionales. Las rutas de alta montaña exigen preparación y equipo.</p>
    <div class="filters" role="group" aria-label="Filtrar por dificultad">
      <button type="button" class="on" data-level="">Todas</button>
      ${levels.map((l) => `<button type="button" data-level="${esc(l)}">${esc(ds.levels[l] ?? l)}</button>`).join('')}
    </div>
    ${carousel('car-senderos', 'senderos oficiales', items)}
    <p class="small">${esc(ds.note)} Fuente: ${ext(ds.sourceUrl, esc(ds.source))}.</p>
  </section>`;
}

export function wikilocSection(ds, official) {
  if (!ds) return '';
  const items = ds.routes.map((r) => `
    <li class="card wk">
      <p class="code">Wikiloc${r.official ? ` · sigue el ${esc(r.official)}` : ''}</p>
      <h3>${esc(r.name)}</h3>
      <ul class="wk-stats"><li><b>${fmtKm(r.km)}</b>distancia</li><li><b>${r.ascent.toLocaleString('es-ES')} m</b>desnivel +</li><li><b>${esc(r.difficulty)}</b>según el autor</li></ul>
      <p class="card-links">${ext(wikilocTrailUrl(r.path), 'Abrir en Wikiloc', 'btn')}</p>
    </li>`);
  return `
  <section id="wikiloc" class="wrap" aria-labelledby="wk-h">
    <h2 id="wk-h">Rutas populares en Wikiloc</h2>
    <p class="lead">Rutas compartidas por la comunidad de Wikiloc en el parque. ${official ? 'Cuando coinciden con un sendero oficial lo indicamos.' : ''}</p>
    ${carousel('car-wikiloc', 'rutas de Wikiloc', items)}
    <p class="small">${esc(ds.note)}</p>
  </section>`;
}

export function faunaSection(ds) {
  if (!ds) return '';
  return `
  <section id="fauna" class="wrap" aria-labelledby="fa-h">
    <h2 id="fa-h">Fauna: qué puedes ver y cómo actuar</h2>
    <p class="lead">Las especies que más se ven y las más delicadas. Observa siempre desde lejos, en silencio y sin salir del sendero.</p>
    <ul class="fauna">${ds.species.map((s) => `
      <li class="card sp">
        <figure class="sp-photo" data-wiki="${esc(s.wiki)}"><div class="ph" aria-hidden="true"></div><figcaption class="credit"></figcaption></figure>
        <div class="sp-body">
          <p class="code">${esc(s.group)} · <i>${esc(s.scientific)}</i></p>
          <h3>${esc(s.name)}</h3>
          <p class="chance chance-${esc(s.chance)}"><span class="meter" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Probabilidad de verlo: <b>${esc(ds.levels[s.chance])}</b></p>
          <p><b>Dónde y cuándo.</b> ${esc(s.where)}</p>
          <p><b>Cómo actuar.</b> ${esc(s.act)}</p>
          <p class="small">${esc(s.facts)}</p>
        </div>
      </li>`).join('')}
    </ul>
    <p class="small">${esc(ds.note)} Fotos de Wikimedia Commons con la licencia que indica cada una.</p>
  </section>`;
}

export function safetySection(ds) {
  if (!ds) return '';
  const byKind = Object.keys(ds.categories).map((k) => [k, ds.places.filter((p) => p.kind === k)]);
  return `
  <section id="seguridad" class="wrap" aria-labelledby="sg-h">
    <h2 id="sg-h">Red segura</h2>
    <p class="lead">${esc(ds.note)}</p>
    <ul class="sos">${ds.emergency.map((e) => `<li>${e.phone ? `<a class="sos-num" href="${telHref(e.phone)}">${esc(e.phone)}</a>` : ext(e.url, 'App', 'sos-num')}<b>${esc(e.label)}</b><span>${esc(e.text)}</span></li>`).join('')}</ul>
    <p class="small">Todos estos puntos están también en el mapa: activa o desactiva cada tipo en «Capas del mapa».</p>
    <div class="safety">${byKind.map(([k, list]) => `
      <div>
        <h3><span class="dot dot-${k === 'parque' ? 'oficina' : k}" aria-hidden="true"></span>${esc(ds.categories[k])}</h3>
        <ul>${list.map((p) => `<li><b>${esc(p.name)}</b><span>${esc(p.town)}${p.approx ? ' (situación aproximada)' : ''}</span>${p.phone ? tel(p.phone) : ''}${p.note ? `<small>${esc(p.note)}</small>` : ''}<span class="lnk">${ext(googleDirectionsUrl(p.lat, p.lon), 'Cómo llegar')} ${ext(googleMapsUrl(p.lat, p.lon), 'Mapa')}</span></li>`).join('')}</ul>
      </div>`).join('')}
    </div>
    <p class="small">${esc(ds.source)}</p>
  </section>`;
}

export function mapsSection(ds) {
  if (!ds) return '';
  return `
  <section id="planos" class="wrap" aria-labelledby="pl-h">
    <h2 id="pl-h">Planos y uso sin conexión</h2>
    <p class="lead">Planos oficiales para descargar y llevar en el móvil, y la opción de guardar Nivel y el mapa del parque para consultarlos sin cobertura.</p>
    <ul class="maps">${ds.maps.map((m) => `
      <li class="card">
        <p class="code">${esc(m.format)}${m.offline ? ' · descargable' : ''}</p>
        <h3>${ext(m.url, esc(m.title))}</h3>
        <p>${esc(m.text)}</p>
        <p class="small">${esc(m.by)}</p>
      </li>`).join('')}
    </ul>
    <div class="offline card" id="offline">
      <h3>Guardar para usar sin conexión</h3>
      <p>Descarga en este dispositivo la web, los datos del parque y el mapa en 3D hasta un nivel de detalle de senderismo. Hazlo con wifi antes de salir; después funciona sin cobertura.</p>
      <fieldset class="off-layers"><legend>Mapas que guardar</legend>
        <label><input type="checkbox" name="off" value="map" checked> Mapa IGN (unos 10 MB)</label>
        <label><input type="checkbox" name="off" value="topo"> Topográfico MTN (unos 15 MB)</label>
        <label><input type="checkbox" name="off" value="photo"> Satélite PNOA (unos 25 MB)</label>
      </fieldset>
      <div class="off-actions"><button type="button" id="off-save">Guardar el parque</button><button type="button" class="ghost" id="off-cancel" hidden>Cancelar</button></div>
      <progress id="off-progress" max="1" value="0" hidden></progress>
      <p class="small" id="off-status" aria-live="polite"></p>
      <p class="small">Los PDF de arriba se descargan desde las webs oficiales: guárdalos en el móvil con la opción de descarga del navegador.</p>
    </div>
  </section>`;
}

export function tourismSection(ds) {
  const t = ds?.tourism;
  if (!t) return '';
  const row = (x) => `<li><b>${x.url ? ext(x.url, esc(x.name)) : esc(x.name)}</b>${x.region ? `<span>${esc(x.region)}</span>` : ''}${x.phone ? tel(x.phone) : ''}${x.text ? `<small>${esc(x.text)}</small>` : ''}</li>`;
  return `
  <section id="turismo" class="wrap" aria-labelledby="tu-h">
    <h2 id="tu-h">Turismo y reservas</h2>
    <div class="tourism">
      <div><h3>Del parque</h3><ul>${t.park.map(row).join('')}</ul></div>
      <div><h3>Comunidades autónomas</h3><ul>${t.regions.map(row).join('')}</ul></div>
      <div><h3>Concejos y municipios</h3><ul>${t.towns.map(row).join('')}</ul></div>
    </div>
  </section>`;
}

/** Map points from the datasets: AEMET stations, official trail starts and the safety network. */
export function datasetPoints(ds) {
  const pts = [];
  for (const s of ds.estaciones?.stations ?? []) {
    pts.push({ name: `${s.name} (AEMET ${s.id})`, kind: 'estacion', lat: s.lat, lon: s.lon, elevation: s.elevation, station: s, note: `${s.municipality}.${s.inPark ? ' Dentro del parque.' : ''}`, links: [['Datos oficiales AEMET', aemetStationUrl(s)]] });
  }
  for (const p of ds.seguridad?.places ?? []) {
    pts.push({ name: p.name, kind: p.kind === 'parque' ? 'oficina' : p.kind, lat: p.lat, lon: p.lon, phone: p.phone, note: [p.town, p.note].filter(Boolean).join('. ') });
  }
  const seen = new Set();
  for (const t of ds.senderos?.trails ?? []) {
    if (!t.start) continue;
    const key = `${t.start.lat},${t.start.lon}`;
    const codes = ds.senderos.trails.filter((o) => o.start && `${o.start.lat},${o.start.lon}` === key).map((o) => o.code);
    if (seen.has(key)) continue;
    seen.add(key);
    pts.push({ name: t.start.name, kind: 'sendero', lat: t.start.lat, lon: t.start.lon, note: `Inicio de ${codes.join(', ')}.`, links: [['Ficha oficial', ds.senderos.baseUrl + t.page]] });
  }
  return pts;
}
