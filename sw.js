// Nivel service worker: keeps the site, the park data and the map tiles you saved usable without coverage.
// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.
const VERSION = 'nivel-v1';
const SHELL = `${VERSION}-shell`;
const TILES = 'nivel-tiles';
const DATA = `${VERSION}-data`;

const SHELL_FILES = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest', 'assets/favicon.svg',
  'src/main.js', 'src/views.js', 'src/map.js', 'src/weather.js', 'src/meteo.js', 'src/links.js',
  'src/stations.js', 'src/sections.js', 'src/offline.js', 'src/datasets.js', 'src/data/parks.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key !== TILES && !key.startsWith(VERSION)) await caches.delete(key);
    await self.clients.claim();
  })());
});

const isTile = (url) => url.hostname === 'www.ign.es' && url.pathname.startsWith('/wmts/') || url.hostname === 's3.amazonaws.com' && url.pathname.startsWith('/elevation-tiles-prod/');
const isLive = (url) => url.hostname.endsWith('open-meteo.com') || url.hostname.endsWith('wikipedia.org') || url.hostname === 'upload.wikimedia.org';
const isLib = (url) => url.hostname === 'cdn.jsdelivr.net' || url.hostname.endsWith('googleapis.com') || url.hostname.endsWith('gstatic.com');

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (isTile(url)) event.respondWith(cacheFirst(req, TILES));
  else if (isLive(url)) event.respondWith(networkFirst(req, DATA));
  else if (url.origin === self.location.origin || isLib(url)) event.respondWith(staleWhileRevalidate(req, SHELL));
});

async function cacheFirst(req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}

async function networkFirst(req, name) {
  const cache = await caches.open(name);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (e) {
    const hit = await cache.match(req);
    if (hit) return hit;
    throw e;
  }
}

async function staleWhileRevalidate(req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
  const fresh = fetch(req).then((res) => {
    if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
    return res;
  }).catch(() => hit);
  return hit ?? fresh;
}
