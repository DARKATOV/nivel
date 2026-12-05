// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PARKS, byId, formatHa } from '../../src/data/parks.js';

test('the 15 national parks of the network, with unique ids', () => {
  assert.equal(PARKS.length, 15);
  assert.equal(new Set(PARKS.map((p) => p.id)).size, 15);
  assert.equal(byId('picos-de-europa').name, 'Picos de Europa');
  assert.equal(byId('nope'), undefined);
});

test('every park has the official facts, a centre in Spain and official sources', () => {
  for (const p of PARKS) {
    assert.ok(p.name && p.region && p.declared, p.id);
    assert.ok(p.areaHa > 1000, `${p.id} area`);
    assert.ok(p.year >= 1918 && p.year <= 2026, `${p.id} year`);
    const [lat, lon] = p.center;
    assert.ok(lat > 27 && lat < 44 && lon > -18.5 && lon < 4.5, `${p.id} centre ${p.center}`);
    assert.ok(p.official.startsWith('https://www.miteco.gob.es/'), `${p.id} official`);
    assert.ok(p.sources.length >= 1 && p.sources.every(([, url]) => url.startsWith('https://')), `${p.id} sources`);
  }
});

test('Picos de Europa: refuges and places sit inside the park area', () => {
  const p = byId('picos-de-europa');
  assert.ok(p.detailed);
  assert.equal(p.refuges.length, 9);
  for (const r of [...p.refuges, ...p.places]) {
    assert.ok(r.lat > 43.1 && r.lat < 43.32 && r.lon > -5.1 && r.lon < -4.68, `${r.name} ${r.lat},${r.lon}`);
  }
  for (const r of p.refuges) assert.ok(r.elevation > 1000 && r.phone, r.name);
  assert.ok(p.history.some(([year]) => year === '1918'));
});

test('hectares in Spanish format', () => {
  assert.equal(formatHa(66030.36), '66.030 ha');
  assert.equal(formatHa(3030), '3.030 ha');
  assert.equal(formatHa(90800.52), '90.801 ha');
  assert.equal(formatHa(850), '850 ha');
});
