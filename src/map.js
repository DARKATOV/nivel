// 3D terrain map with MapLibre GL: IGN base map or PNOA orthophoto, open elevation tiles and markers.
// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.
/* global maplibregl */
import { googleMapsUrl, googleDirectionsUrl, wikilocUrl } from './links.js';

const IGN = (service, layer, format) => `https://www.ign.es/wmts/${service}?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${layer}&STYLE=default&TILEMATRIXSET=GoogleMapsCompatible&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=${format}`;

const STYLE = {
  version: 8,
  sources: {
    base: { type: 'raster', tiles: [IGN('ign-base', 'IGNBaseTodo', 'image/jpeg')], tileSize: 256, maxzoom: 18, attribution: '© <a href="https://www.ign.es" target="_blank" rel="noopener">Instituto Geográfico Nacional</a>' },
    photo: { type: 'raster', tiles: [IGN('pnoa-ma', 'OI.OrthoimageCoverage', 'image/jpeg')], tileSize: 256, maxzoom: 19, attribution: 'PNOA cedido por © <a href="https://www.ign.es" target="_blank" rel="noopener">IGN</a>' },
    dem: { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], encoding: 'terrarium', tileSize: 256, maxzoom: 14, attribution: 'Relieve: Terrain Tiles (AWS Open Data)' },
  },
  layers: [
    { id: 'base', type: 'raster', source: 'base' },
    { id: 'photo', type: 'raster', source: 'photo', layout: { visibility: 'none' } },
    { id: 'shade', type: 'hillshade', source: 'dem', paint: { 'hillshade-exaggeration': 0.35, 'hillshade-shadow-color': '#1f2a24' } },
  ],
  sky: { 'sky-color': '#cfe0ea', 'horizon-color': '#eef1ea', 'fog-color': '#eef1ea', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.4, 'fog-ground-blend': 0.6 },
};

const KIND_LABEL = { refugio: 'Refugio', lago: 'Lago', cumbre: 'Cumbre', ruta: 'Ruta', pueblo: 'Lugar', parque: 'Parque nacional' };

/**
 * Creates the map inside `container`. `points` are { name, kind, lat, lon, note?, elevation?, href? }.
 * `onWeather(point)` is called when the visitor asks for the forecast of a point.
 */
export function createMap(container, { center, zoom, points = [], pitch = 55, bearing = -15, onWeather } = {}) {
  if (typeof maplibregl === 'undefined') {
    container.innerHTML = '<p class="map-fallback">No se ha podido cargar el mapa. Comprueba tu conexión o desactiva el bloqueador de contenido.</p>';
    return null;
  }
  const map = new maplibregl.Map({
    container,
    style: STYLE,
    center: [center[1], center[0]],
    zoom,
    pitch,
    bearing,
    maxPitch: 80,
    attributionControl: { compact: true },
    cooperativeGestures: window.matchMedia('(pointer: coarse)').matches,
    locale: {
      'NavigationControl.ZoomIn': 'Acercar', 'NavigationControl.ZoomOut': 'Alejar', 'NavigationControl.ResetBearing': 'Orientar al norte',
      'FullscreenControl.Enter': 'Pantalla completa', 'FullscreenControl.Exit': 'Salir de pantalla completa',
      'TerrainControl.Enable': 'Ver relieve 3D', 'TerrainControl.Disable': 'Ver en plano',
      'CooperativeGesturesHandler.MobileHelpText': 'Usa dos dedos para mover el mapa',
    },
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  map.addControl(new maplibregl.FullscreenControl(), 'top-right');
  map.addControl(new maplibregl.TerrainControl({ source: 'dem', exaggeration: 1.4 }), 'top-right');
  map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
  map.on('load', () => map.setTerrain({ source: 'dem', exaggeration: 1.4 }));

  for (const p of points) addMarker(map, p, onWeather);
  if (points.length > 1 && zoom === undefined) fit(map, points);
  return map;
}

/** Switches between the IGN map and the PNOA orthophoto. */
export function setBase(map, which) {
  if (!map) return;
  const apply = () => {
    map.setLayoutProperty('base', 'visibility', which === 'photo' ? 'none' : 'visible');
    map.setLayoutProperty('photo', 'visibility', which === 'photo' ? 'visible' : 'none');
  };
  if (map.isStyleLoaded()) apply(); else map.once('load', apply);
}

export function flyTo(map, p, zoom = 13) {
  map?.flyTo({ center: [p.lon, p.lat], zoom, pitch: 60, essential: true, duration: 1800 });
}

function fit(map, points) {
  const b = new maplibregl.LngLatBounds();
  points.forEach((p) => b.extend([p.lon, p.lat]));
  map.fitBounds(b, { padding: 60, pitch: 50, duration: 0 });
}

function addMarker(map, p, onWeather) {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = `pin pin-${p.kind}`;
  el.setAttribute('aria-label', `${KIND_LABEL[p.kind] ?? 'Punto'}: ${p.name}`);
  const pop = new maplibregl.Popup({ offset: 18, maxWidth: '280px', focusAfterOpen: true }).setDOMContent(popupContent(p, onWeather));
  new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat([p.lon, p.lat]).setPopup(pop).addTo(map);
}

function popupContent(p, onWeather) {
  const box = document.createElement('div');
  box.className = 'pop';
  const kind = document.createElement('p');
  kind.className = 'pop-kind';
  kind.textContent = `${KIND_LABEL[p.kind] ?? ''}${p.elevation ? ` · ${p.elevation.toLocaleString('es-ES')} m` : ''}`;
  const h = document.createElement('h3');
  if (p.href) {
    const a = document.createElement('a');
    a.href = p.href;
    a.textContent = p.name;
    h.append(a);
  } else h.textContent = p.name;
  box.append(kind, h);
  if (p.note) {
    const n = document.createElement('p');
    n.textContent = p.note;
    box.append(n);
  }
  const actions = document.createElement('div');
  actions.className = 'pop-actions';
  if (onWeather) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Ver el tiempo aquí';
    b.addEventListener('click', () => onWeather(p));
    actions.append(b);
  }
  for (const [label, url] of [['Google Maps', googleMapsUrl(p.lat, p.lon)], ['Cómo llegar', googleDirectionsUrl(p.lat, p.lon)], ['Rutas en Wikiloc', wikilocUrl(p.lat, p.lon)]]) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = label;
    actions.append(a);
  }
  box.append(actions);
  return box;
}
