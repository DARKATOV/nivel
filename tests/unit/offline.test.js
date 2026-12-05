// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tileOf, tilesForBounds, tileUrl, boundsOf } from '../../src/offline.js';
import { historyUrl, summarizeHistory, madridToday } from '../../src/meteo.js';
import { aemetStationUrl, telHref, wikilocTrailUrl } from '../../src/links.js';

test('tile maths match the Web Mercator grid', () => {
  assert.deepEqual(tileOf(0, 0, 1), { x: 1, y: 1 });
  assert.deepEqual(tileOf(85.05, 179.99, 4), { x: 15, y: 0 });
  assert.equal(tileOf(0.01, -4.85, 10).y, 511);
  assert.equal(tileOf(43.2, -4.85, 10).x, 498);
  const tiles = tilesForBounds([43.1, -5.0, 43.3, -4.7], 10, 12);
  assert.ok(tiles.length > 5 && tiles.every((t) => t.z >= 10 && t.z <= 12));
  assert.equal(tileUrl('a/{z}/{x}/{y}.png', { z: 3, x: 4, y: 5 }), 'a/3/4/5.png');
  assert.deepEqual(boundsOf([{ lat: 1, lon: 2 }, { lat: 3, lon: 4 }], 0), [1, 2, 3, 4]);
});

test('station record asks for 7 days back and 7 ahead only', () => {
  const u = new URL(historyUrl({ lat: 43.2025, lon: -4.82111, elevation: 1970 }));
  assert.equal(u.searchParams.get('past_days'), '7');
  assert.equal(u.searchParams.get('forecast_days'), '7');
  assert.equal(u.searchParams.get('elevation'), '1970');
  const rows = summarizeHistory({ daily: { time: ['2026-12-04', '2026-12-05', '2026-12-06'], temperature_2m_max: [5, 6, 7], temperature_2m_min: [-1, 0, 1], precipitation_sum: [0, 2, 0], wind_gusts_10m_max: [30, 40, 50], weather_code: [0, 61, 3] } }, '2026-12-05');
  assert.deepEqual(rows.map((r) => [r.past, r.today]), [[true, false], [false, true], [false, false]]);
  assert.equal(rows[1].label, 'Lluvia débil');
  assert.match(madridToday(new Date('2026-12-05T23:30:00Z')), /^2026-12-06$/);
});

test('links to AEMET, phones and Wikiloc', () => {
  assert.equal(aemetStationUrl({ id: '1178I', region: 'ast' }), 'https://www.aemet.es/es/eltiempo/observacion/ultimosdatos?k=ast&l=1178I');
  assert.ok(aemetStationUrl({ id: '1178I', region: 'ast' }, true).endsWith('&w=2'));
  assert.equal(telHref('942 730 999 (verano)'), 'tel:942730999');
  assert.equal(wikilocTrailUrl('ruta-1'), 'https://es.wikiloc.com/rutas-senderismo/ruta-1');
});
