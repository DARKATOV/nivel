// Deep links to external services. They open the service; this site sends them no data.
// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.

/** Google Maps at a point (no API key needed). */
export const googleMapsUrl = (lat, lon) => `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(5)},${lon.toFixed(5)}`;

/** Google Maps directions to a point from the user's location. */
export const googleDirectionsUrl = (lat, lon) => `https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(5)},${lon.toFixed(5)}`;

/** Wikiloc trail map around a point, as a box of ± `km` kilometres. */
export function wikilocUrl(lat, lon, km = 6) {
  const dLat = km / 111.32;
  const dLon = km / (111.32 * Math.cos((lat * Math.PI) / 180));
  const sw = `${(lat - dLat).toFixed(4)},${(lon - dLon).toFixed(4)}`;
  const ne = `${(lat + dLat).toFixed(4)},${(lon + dLon).toFixed(4)}`;
  return `https://es.wikiloc.com/wikiloc/map.do?sw=${sw}&ne=${ne}&page=1`;
}

/** A Wikiloc trail page from its path. */
export const wikilocTrailUrl = (path) => `https://es.wikiloc.com/rutas-senderismo/${encodeURIComponent(path)}`;

/** AEMET official observations of a station: `daily` gives the last 7 days, otherwise the last 24 hours. */
export const aemetStationUrl = ({ id, region }, daily = false) => `https://www.aemet.es/es/eltiempo/observacion/ultimosdatos?k=${region}&l=${encodeURIComponent(id)}${daily ? '&w=2' : ''}`;

/** AEMET mountain forecast (official Spanish weather service). */
export const AEMET_MOUNTAIN = 'https://www.aemet.es/es/eltiempo/prediccion/montana';

/** Emergency number in Spain. */
export const EMERGENCY = '112';

/** tel: link target from a written phone number ("985 92 52 00 (verano)" → "985925200"). */
export const telHref = (phone) => `tel:${String(phone).replace(/\(.*?\)/g, '').replace(/[^\d+]/g, '')}`;
