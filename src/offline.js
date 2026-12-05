// Offline mode: registers the service worker and saves the park's map tiles for use without coverage.
// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.
import { DATASETS, datasetPath } from './datasets.js';

/** Web Mercator tile column and row of a point at zoom `z`. */
export function tileOf(lat, lon, z) {
  const n = 2 ** z;
  const x = Math.floor(((lon + 180) / 360) * n);
  const r = (lat * Math.PI) / 180;
  const y = Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n);
  return { x: Math.min(n - 1, Math.max(0, x)), y: Math.min(n - 1, Math.max(0, y)) };
}

/** Every tile covering the box [south, west, north, east] from zoom `zMin` to `zMax`. */
export function tilesForBounds([south, west, north, east], zMin, zMax) {
  const out = [];
  for (let z = zMin; z <= zMax; z++) {
    const a = tileOf(north, west, z);
    const b = tileOf(south, east, z);
    for (let x = a.x; x <= b.x; x++) for (let y = a.y; y <= b.y; y++) out.push({ z, x, y });
  }
  return out;
}

/** Fills a {z}/{x}/{y} template. */
export const tileUrl = (template, { z, x, y }) => template.replace('{z}', z).replace('{x}', x).replace('{y}', y);

/** Box around a set of points, with a margin in degrees. */
export function boundsOf(points, margin = 0.03) {
  const lats = points.map((p) => p.lat);
  const lons = points.map((p) => p.lon);
  return [Math.min(...lats) - margin, Math.min(...lons) - margin, Math.max(...lats) + margin, Math.max(...lons) + margin];
}

export function registerServiceWorker() {
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

/**
 * Downloads the tiles of `bounds` for the chosen layers into the tile cache, plus the park data.
 * `onProgress(done, total)` reports progress; `signal` lets the visitor cancel.
 */
export async function saveArea({ parkId, bounds, templates, demTemplate, zMax = 14, demMax = 13, onProgress, signal }) {
  if (!('caches' in window)) throw new Error('Este navegador no permite guardar mapas sin conexión.');
  const urls = [];
  for (const t of templates) urls.push(...tilesForBounds(bounds, 8, zMax).map((tile) => tileUrl(t, tile)));
  if (demTemplate) urls.push(...tilesForBounds(bounds, 8, demMax).map((tile) => tileUrl(demTemplate, tile)));
  const tiles = await caches.open('nivel-tiles');
  const shell = await caches.open('nivel-v1-shell');
  await shell.addAll((DATASETS[parkId] ?? []).map((n) => datasetPath(parkId, n))).catch(() => {});
  let done = 0;
  let failed = 0;
  const queue = [...urls];
  const worker = async () => {
    while (queue.length && !signal?.aborted) {
      const url = queue.shift();
      try {
        if (!(await tiles.match(url))) {
          const res = await fetch(url, { mode: 'cors' });
          if (res.ok) await tiles.put(url, res); else failed++;
        }
      } catch { failed++; }
      onProgress?.(++done, urls.length);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  return { total: urls.length, failed, cancelled: Boolean(signal?.aborted) };
}

/** Space used by this site in the browser, in MB, when the browser tells us. */
export async function usedMB() {
  const est = await navigator.storage?.estimate?.();
  return est?.usage ? Math.round(est.usage / 1048576) : null;
}
