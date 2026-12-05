// Page templates. All text is ours or summarised from official sources; values are escaped anyway.
// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.
import { PARKS, CONSULTED, formatHa } from './data/parks.js';
import { googleMapsUrl, wikilocUrl, telHref, AEMET_MOUNTAIN, EMERGENCY } from './links.js';
import { esc, stationsSection, trailsSection, wikilocSection, faunaSection, safetySection, mapsSection, tourismSection, datasetPoints } from './sections.js';

export { esc };

/** Strip of official State sources, shown on the home page and on each park. */
export function officialStrip() {
  return `
  <aside class="official" aria-label="Fuentes oficiales">
    <p><b>Información de fuentes oficiales del Estado</b> y de las comunidades autónomas:</p>
    <ul>
      <li><a href="https://www.miteco.gob.es/es/red-parques-nacionales.html" target="_blank" rel="noopener">Red de Parques Nacionales (MITECO)</a></li>
      <li><a href="https://www.aemet.es" target="_blank" rel="noopener">AEMET</a></li>
      <li><a href="https://www.ign.es" target="_blank" rel="noopener">Instituto Geográfico Nacional y CNIG</a></li>
      <li><a href="https://www.guardiacivil.es" target="_blank" rel="noopener">Guardia Civil</a> y servicios del 112</li>
    </ul>
  </aside>`;
}

export function homeView() {
  const sorted = [...PARKS].sort((a, b) => a.year - b.year || a.name.localeCompare(b.name, 'es'));
  return `
  <section class="hero">
    <div class="hero-map" id="map" aria-label="Mapa 3D de España con los parques nacionales"></div>
    <div class="hero-text">
      <h1>Los parques nacionales de España, para conocerlos y cuidarlos.</h1>
      <p>El tiempo y las estaciones de AEMET, el relieve en 3D, los senderos oficiales, la fauna, los refugios y una red segura de los 15 parques de la Red, con datos de fuentes oficiales del Estado.</p>
      <a class="cta" href="#/parque/picos-de-europa">Empezar por Picos de Europa</a>
    </div>
  </section>
  <div class="wrap strip">${officialStrip()}</div>
  <section class="wrap" aria-labelledby="list-title">
    <h2 id="list-title">Los 15 parques nacionales</h2>
    <p class="lead">De Picos de Europa, el primero, declarado en 1918, a Sierra de las Nieves, el último, en 2021.</p>
    <ol class="parks">
      ${sorted.map((p) => `
      <li>
        <a href="#/parque/${p.id}">
          <span class="yr">${p.year}</span>
          <span class="nm">${esc(p.name)}${p.detailed ? ' <em>ficha completa</em>' : ''}</span>
          <span class="rg">${esc(p.region)}</span>
          <span class="hb">${esc(p.habitat)}</span>
          <span class="ha">${esc(p.areaNote ?? formatHa(p.areaHa))}</span>
        </a>
      </li>`).join('')}
    </ol>
  </section>
  ${careSection()}`;
}

export function parkView(p, ds = {}) {
  const points = parkPoints(p);
  const sections = [['perfil', 'Perfil'], p.history && ['historia', 'Historia'], p.nature && ['naturaleza', 'Naturaleza'], ['mapa', 'Mapa 3D'], ['tiempo', 'Tiempo'], ds.estaciones && ['estaciones', 'Estaciones'], ['calculadora', 'Calculadora'], ds.senderos && ['senderos', 'Senderos oficiales'], ds.wikiloc && ['wikiloc', 'Wikiloc'], p.refuges && ['refugios', 'Refugios'], ds.fauna && ['fauna', 'Fauna'], ds.seguridad && ['seguridad', 'Red segura'], ds.recursos && ['planos', 'Planos y sin conexión'], ds.recursos && ['turismo', 'Turismo'], ['visita', 'Visita responsable'], ['fuentes', 'Fuentes']].filter(Boolean);
  const layerKinds = [['refugio', 'Refugios'], ['lago', 'Lagos y lugares'], ds.estaciones && ['estacion', 'Estaciones AEMET'], ds.senderos && ['sendero', 'Inicio de senderos'], ds.seguridad && ['oficina', 'Oficinas del parque'], ds.seguridad && ['salud', 'Salud'], ds.seguridad && ['bomberos', 'Bomberos'], ds.seguridad && ['guardia', 'Guardia Civil']].filter(Boolean);
  return `
  <article class="park">
    <header class="park-head wrap">
      <p class="crumb"><a href="#/">Parques nacionales</a></p>
      <h1>${esc(p.name)}</h1>
      <p class="park-sub">${esc(p.region)} · declarado en ${p.year} · ${esc(p.areaNote ?? formatHa(p.areaHa))}</p>
      <nav class="sections" aria-label="Apartados">${sections.map(([id, label]) => `<a href="#/parque/${p.id}/${id}">${label}</a>`).join('')}</nav>
      ${officialStrip()}
    </header>

    <section id="perfil" class="wrap two">
      <div>
        <h2>Perfil</h2>
        ${(p.profile ?? [`${p.name} es un parque nacional de ${p.region}${p.provinces ? ` (${p.provinces})` : ''}. Su paisaje: ${p.habitat.toLowerCase()}.`]).map((t) => `<p>${esc(t)}</p>`).join('')}
        ${p.detailed ? '' : `<p class="note">Estamos preparando la ficha completa de este parque, con historia, naturaleza y servicios. Mientras tanto tienes sus datos oficiales, el mapa 3D y el tiempo, y la <a href="${esc(p.official)}" target="_blank" rel="noopener">página oficial del parque</a>.</p>`}
      </div>
      <dl class="facts">
        ${(p.facts ?? [
          ['Superficie', p.areaNote ?? formatHa(p.areaHa)],
          ['Comunidad', p.region],
          p.provinces && ['Provincia', p.provinces],
          ['Declaración', p.declared],
          p.reclassified && ['Reclasificación', p.reclassified],
        ]).filter(Boolean).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
        ${p.detailed ? `<div><dt>Normativa</dt><dd>${esc(p.declared)}; ${esc(p.reclassified)}</dd></div>` : ''}
        ${p.protections ? `<div><dt>Otras figuras</dt><dd>${p.protections.map(esc).join(' · ')}</dd></div>` : ''}
        ${p.contact ? `<div><dt>Contacto del parque</dt><dd>${p.contact.address ? `${esc(p.contact.address)}<br>` : ''}${p.contact.phone ? `<a href="tel:${esc(p.contact.phone.replace(/\s/g, ''))}">${esc(p.contact.phone)}</a>` : ''}${p.contact.email ? ` · <a href="mailto:${esc(p.contact.email)}">${esc(p.contact.email)}</a>` : ''}</dd></div>` : ''}
      </dl>
    </section>

    ${p.history ? `
    <section id="historia" class="wrap">
      <h2>Historia</h2>
      <ol class="timeline">${p.history.map(([when, what]) => `<li><b>${esc(when)}</b><p>${esc(what)}</p></li>`).join('')}</ol>
    </section>` : ''}

    ${p.nature ? `
    <section id="naturaleza" class="wrap">
      <h2>Naturaleza</h2>
      <div class="cols">${p.nature.map((t) => `<p>${esc(t)}</p>`).join('')}</div>
    </section>` : ''}

    <section id="mapa" class="mapsec">
      <div class="wrap map-head">
        <h2>Mapa 3D</h2>
        <p>Arrastra con el botón derecho o con dos dedos para inclinar y girar. Pulsa un punto para ver el tiempo, abrirlo en Google Maps o buscar rutas en Wikiloc.</p>
        <div class="seg" role="radiogroup" aria-label="Tipo de mapa">
          <label><input type="radio" name="base" value="map" checked><span>Mapa</span></label>
          <label><input type="radio" name="base" value="topo"><span>Topográfico</span></label>
          <label><input type="radio" name="base" value="photo"><span>Satélite</span></label>
        </div>
      </div>
      <fieldset class="wrap layers"><legend>Capas del mapa</legend>${layerKinds.map(([k, label]) => `<label><input type="checkbox" name="layer" value="${k}" checked><span class="dot dot-${k}" aria-hidden="true"></span>${label}</label>`).join('')}</fieldset>
      <div class="park-map" id="map" aria-label="Mapa 3D del parque"></div>
      <div class="wrap map-links">
        <a href="${googleMapsUrl(p.center[0], p.center[1])}" target="_blank" rel="noopener">Abrir el parque en Google Maps</a>
        <a href="${wikilocUrl(p.center[0], p.center[1], 15)}" target="_blank" rel="noopener">Rutas del parque en Wikiloc</a>
        ${p.centerNote ? `<span>${esc(p.centerNote)}</span>` : ''}
      </div>
    </section>

    <section id="tiempo" class="wrap weather" aria-labelledby="wx-title">
      <div class="wx-head">
        <h2 id="wx-title">Tiempo</h2>
        <label>Lugar
          <select id="wx-point">${points.map((pt, i) => `<option value="${i}">${esc(pt.name)}${pt.elevation ? ` (${pt.elevation.toLocaleString('es-ES')} m)` : ''}</option>`).join('')}</select>
        </label>
      </div>
      <div id="wx" class="wx">
        <p class="wx-status" aria-live="polite"></p>
        <ul class="wx-warn"></ul>
        <ol class="wx-days"></ol>
        <figure class="wx-chart-box">
          <div class="wx-chart"></div>
          <figcaption><span class="k-temp">Temperatura</span><span class="k-rain">Probabilidad de lluvia</span><span class="k-rh">Humedad relativa</span> · próximas 48 horas</figcaption>
        </figure>
        <p class="small">Previsión numérica orientativa. Antes de salir consulta la <a href="${AEMET_MOUNTAIN}" target="_blank" rel="noopener">predicción de montaña oficial de AEMET</a>.</p>
      </div>
    </section>

    ${stationsSection(ds.estaciones)}

    <section id="calculadora" class="wrap calc">
      <h2>Calculadora de montaña</h2>
      <p>Con la temperatura y la humedad de donde estás, estima cómo estará arriba: temperatura, humedad, sensación térmica, cota de hielo y si la cumbre estará dentro de la nube.</p>
      <form id="calc-form" class="calc-form">
        <label>Temperatura (°C)<input name="t" inputmode="decimal" value="14"></label>
        <label>Humedad (%)<input name="rh" inputmode="decimal" value="75"></label>
        <label>Viento (km/h)<input name="wind" inputmode="decimal" value="15"></label>
        <label>Altitud donde mides (m)<input name="from" inputmode="decimal" value="1000"></label>
        <label>Altitud de destino (m)<input name="to" inputmode="decimal" value="2000"></label>
        <button type="button" id="calc-fill">Usar el tiempo actual del lugar elegido</button>
      </form>
      <div id="calc-out" aria-live="polite"></div>
      <p class="small">Estimación con un descenso estándar de 6,5 °C por cada 1.000 m. Las inversiones térmicas, el sol o el viento local pueden cambiarlo mucho.</p>
    </section>

    ${trailsSection(ds.senderos)}
    ${wikilocSection(ds.wikiloc, ds.senderos)}

    ${p.refuges ? `
    <section id="refugios" class="wrap">
      <h2>Refugios</h2>
      <p class="lead">Reserva siempre antes de subir. La mayoría se reservan en línea en el portal de reservas de los refugios; el resto, por teléfono. Plazas, épocas y servicios según la guía oficial del parque; confírmalos al reservar.</p>
      <div class="tbl"><table class="refuges">
        <thead><tr><th scope="col">Refugio</th><th scope="col">Macizo</th><th scope="col">Altitud</th><th scope="col">Plazas</th><th scope="col">Apertura</th><th scope="col">Reserva</th><th scope="col">Contacto</th><th scope="col"><span class="sr">Enlaces</span></th></tr></thead>
        <tbody>${p.refuges.map((r) => `
          <tr>
            <th scope="row">${esc(r.name)}${r.services ? `<small>${esc(r.services)}</small>` : ''}</th>
            <td>${esc(r.massif)}</td>
            <td>${r.elevation.toLocaleString('es-ES')} m</td>
            <td>${r.beds ?? '—'}</td>
            <td>${esc(r.open)}</td>
            <td>${r.booking ? `<a class="btn small-btn" href="${esc(r.booking)}" target="_blank" rel="noopener">Reservar</a>` : 'Por teléfono'}</td>
            <td>${r.phone.split(' · ').map((ph) => `<a href="${telHref(ph)}">${esc(ph)}</a>`).join('<br>')}${r.email ? `<br><a href="mailto:${esc(r.email)}">${esc(r.email)}</a>` : ''}</td>
            <td class="lnk"><a href="${googleMapsUrl(r.lat, r.lon)}" target="_blank" rel="noopener">Mapa</a><a href="${wikilocUrl(r.lat, r.lon, 4)}" target="_blank" rel="noopener">Rutas</a></td>
          </tr>`).join('')}</tbody>
      </table></div>
      ${p.refuges.some((r) => r.booking) ? '<p class="small">Reservas en línea: <a href="https://www.reservarefugios.com/es/refugios" target="_blank" rel="noopener">reservarefugios.com</a>, el portal de reservas de los refugios de Picos de Europa. Nivel no gestiona reservas.</p>' : ''}
      ${p.practical ? `<dl class="practical">${p.practical.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
    </section>` : ''}

    ${faunaSection(ds.fauna)}
    ${safetySection(ds.seguridad)}
    ${mapsSection(ds.recursos)}
    ${tourismSection(ds.recursos)}

    ${careSection()}

    <section id="fuentes" class="wrap sources">
      <h2>Fuentes</h2>
      <p>Datos oficiales de la Red de Parques Nacionales (Ministerio para la Transición Ecológica y el Reto Demográfico), consultados el ${CONSULTED}. Los textos son resúmenes propios.</p>
      <ul>${p.sources.map(([label, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a></li>`).join('')}</ul>
      ${ds.estaciones ? `<p>Estaciones: ${esc(ds.estaciones.source)}. Senderos: ${esc(ds.senderos?.source ?? '')}. Red segura: ${esc(ds.seguridad?.source ?? '')}</p>` : ''}
      ${Object.keys(ds).length ? `<p class="small">Todos estos datos están guardados en el repositorio del proyecto, en <code>data/${p.id}/</code>.</p>` : ''}
      <p class="small">Situación de lugares y refugios: © colaboradores de OpenStreetMap${p.refuges?.some((r) => r.approx) ? '. El refugio José Ramón Lueje se sitúa en el Jou de los Cabrones de forma aproximada' : ''}. Tiempo y registro de estaciones: Open-Meteo (CC BY 4.0), con observaciones oficiales en AEMET. Mapas: © Instituto Geográfico Nacional.</p>
    </section>
  </article>`;
}

function careSection() {
  return `
  <section id="visita" class="wrap care">
    <h2>Visita responsable</h2>
    <ul>
      <li><b>No dejes rastro.</b> Vuelve con toda tu basura, también la orgánica.</li>
      <li><b>Quédate en el sendero.</b> Atajar erosiona y pisotea la flora de altura.</li>
      <li><b>Observa la fauna de lejos.</b> No le des de comer y lleva a tu perro atado.</li>
      <li><b>Sin fuego.</b> Ni hogueras ni barbacoas fuera de las zonas permitidas.</li>
      <li><b>Infórmate antes.</b> Algunos accesos están regulados en temporada y los refugios se reservan.</li>
      <li><b>Prepara la salida.</b> Revisa el tiempo, di a alguien tu ruta y, si hay una emergencia, llama al ${EMERGENCY}.</li>
    </ul>
  </section>`;
}

export function aboutView() {
  return `
  <article class="wrap about">
    <h1>Sobre Nivel</h1>
    <p>Nivel es una guía gratuita e independiente de los parques nacionales de España, hecha para planificar mejor las visitas y cuidar estos espacios. Reúne en un solo sitio información de fuentes oficiales del Estado y de las comunidades autónomas. No es una web oficial ni está vinculada al Ministerio ni a los parques.</p>
    <p class="sig">Nivel, by Xato.</p>
    <h2>De dónde salen los datos</h2>
    <ul>
      <li>Fichas, historia, refugios, senderos oficiales, oficinas del parque y planos: Red de Parques Nacionales (MITECO), resumidos con palabras propias y enlazados en cada parque.</li>
      <li>Estaciones meteorológicas: <a href="https://www.aemet.es" target="_blank" rel="noopener">AEMET</a>, con enlace a sus observaciones oficiales. El registro de dos semanas y la previsión vienen de <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> (CC BY 4.0), corregidos por altitud.</li>
      <li>Mapa base, Mapa Topográfico Nacional y ortofoto PNOA: <a href="https://www.ign.es" target="_blank" rel="noopener">Instituto Geográfico Nacional</a> (CC BY 4.0). Relieve: Terrain Tiles de AWS Open Data.</li>
      <li>Situación de lugares, centros de salud, bomberos y Guardia Civil: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> (ODbL).</li>
      <li>Fotos de fauna: Wikimedia Commons, con la licencia de cada imagen.</li>
      <li>Google Maps, Wikiloc y el portal de reservas de refugios se abren en sus propias webs; Nivel no les envía ningún dato.</li>
    </ul>
    <h2>Privacidad</h2>
    <p>Nivel no usa cookies, no tiene cuentas y no recoge datos personales. Para mostrar el tiempo, tu navegador pide la previsión del lugar elegido directamente a Open-Meteo, y las fotos de fauna a Wikipedia. Si guardas el parque sin conexión, los mapas y datos se quedan solo en tu dispositivo.</p>
    <h2>Derechos</h2>
    <p>© 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados sobre el nombre Nivel (antes Vereda), el logotipo, el diseño, el código, los textos propios y las bases de datos del proyecto, que además están protegidas por el derecho del fabricante de bases de datos.</p>
    <p>Puedes usar la web para informarte y planificar tus visitas. No está permitido copiarla, extraer sus datos de forma masiva o sistemática, reutilizar el nombre o la imagen de Nivel ni usar sus contenidos para entrenar sistemas de inteligencia artificial sin autorización por escrito: la minería de textos y datos queda expresamente reservada. Los datos de terceros conservan sus licencias.</p>
    <p><a href="https://github.com/DARKATOV/vereda/blob/main/LICENSE" target="_blank" rel="noopener">Aviso de derechos completo</a></p>
  </article>`;
}

export { datasetPoints };

/** Points for the map and the weather selector: park centre, places and refuges. */
export function parkPoints(p) {
  return [
    { name: `${p.name} (centro del parque)`, kind: 'parque', lat: p.center[0], lon: p.center[1] },
    ...(p.places ?? []),
    ...(p.refuges ?? []).map((r) => ({ name: r.name, kind: 'refugio', lat: r.lat, lon: r.lon, elevation: r.elevation, note: `${r.beds ? `${r.beds} plazas · ` : ''}${r.open}. Reserva: ${r.phone}.`, links: r.booking ? [['Reservar', r.booking]] : [] })),
  ];
}
