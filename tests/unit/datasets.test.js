// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DATASETS, datasetPath } from '../../src/datasets.js';

const load = async (park, name) => JSON.parse(await readFile(new URL(`../../${datasetPath(park, name)}`, import.meta.url), 'utf8'));
const inPicos = ({ lat, lon }) => lat > 42.9 && lat < 43.45 && lon > -5.3 && lon < -4.4;

test('every declared dataset exists and is valid JSON', async () => {
  for (const [park, names] of Object.entries(DATASETS)) {
    for (const n of names) assert.ok(await load(park, n), `${park}/${n}`);
  }
});

test('official trails: unique codes, known difficulty and an official page', async () => {
  const d = await load('picos-de-europa', 'senderos');
  assert.equal(d.trails.length, 31);
  assert.equal(new Set(d.trails.map((t) => t.code)).size, d.trails.length);
  for (const t of d.trails) {
    assert.match(t.code, /^(PR|GR)-PNPE \d+$/, t.code);
    assert.ok(d.levels[t.level], `${t.code} level ${t.level}`);
    assert.ok(t.page.endsWith('.html') && t.length && t.duration && t.difficulty, t.code);
    if (t.start) assert.ok(inPicos(t.start), `${t.code} start`);
  }
  assert.ok(d.baseUrl.startsWith('https://www.miteco.gob.es/'));
});

test('AEMET stations: valid ids, altitude and position', async () => {
  const d = await load('picos-de-europa', 'estaciones');
  assert.equal(new Set(d.stations.map((s) => s.id)).size, d.stations.length);
  for (const s of d.stations) {
    assert.match(s.id, /^\d{4}[A-Z]?$/, s.id);
    assert.ok(['ast', 'can', 'cle'].includes(s.region), s.id);
    assert.ok(s.elevation > 100 && s.elevation < 2700, s.id);
    assert.ok(inPicos(s), `${s.id} ${s.lat},${s.lon}`);
  }
  assert.ok(d.stations.filter((s) => s.inPark).length >= 5);
});

test('safety network: categories, positions and 112', async () => {
  const d = await load('picos-de-europa', 'seguridad');
  assert.ok(d.emergency.some((e) => e.phone === '112'));
  for (const p of d.places) {
    assert.ok(d.categories[p.kind], p.name);
    assert.ok(inPicos(p), `${p.name} ${p.lat},${p.lon}`);
  }
  for (const k of Object.keys(d.categories)) assert.ok(d.places.some((p) => p.kind === k), k);
});

test('fauna, Wikiloc and resources are complete', async () => {
  const f = await load('picos-de-europa', 'fauna');
  assert.ok(f.species.length >= 10);
  for (const s of f.species) assert.ok(f.levels[s.chance] && s.wiki && s.where && s.act, s.id);
  const w = await load('picos-de-europa', 'wikiloc');
  for (const r of w.routes) assert.ok(r.path.endsWith(String(r.id)) && r.km > 0, r.name);
  const r = await load('picos-de-europa', 'recursos');
  for (const m of r.maps) assert.ok(m.url.startsWith('https://'), m.title);
  assert.ok(r.tourism.regions.length === 3);
});
