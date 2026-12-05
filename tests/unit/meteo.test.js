// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dewPoint, relativeHumidity, tempAtAltitude, cloudBase, windChill, heatIndex, feelsLike,
  mountainEstimate, forecastUrl, describe, summarize, dayName,
} from '../../src/meteo.js';
import { googleMapsUrl, wikilocUrl, googleDirectionsUrl } from '../../src/links.js';

const near = (a, b, tol, label = '') => assert.ok(Math.abs(a - b) <= tol, `${label} ${a} ≠ ${b} ± ${tol}`);

test('dew point and relative humidity are inverse functions', () => {
  near(dewPoint(20, 50), 9.26, 0.05, 'Td(20 °C, 50 %)');
  near(dewPoint(10, 100), 10, 1e-9, 'saturated');
  near(relativeHumidity(20, dewPoint(20, 65)), 65, 1e-9, 'round trip');
  assert.equal(relativeHumidity(5, 8), 100);
  assert.throws(() => dewPoint(10, 0), RangeError);
});

test('temperature falls 6.5 °C per 1000 m by default', () => {
  assert.equal(tempAtAltitude(15, 500, 2500), 2);
  assert.equal(tempAtAltitude(0, 2000, 1000), 6.5);
});

test('cloud base from the dew point spread', () => {
  assert.equal(cloudBase(15, 7), 1000);
  assert.equal(cloudBase(5, 6), 0);
});

test('wind chill and heat index only apply in their ranges', () => {
  near(windChill(-5, 30), -13, 0.2, 'wind chill');
  assert.equal(windChill(15, 30), 15);
  assert.equal(windChill(0, 3), 0);
  near(heatIndex(32, 70), 40.5, 1, 'heat index');
  assert.equal(heatIndex(25, 80), 25);
  assert.equal(feelsLike(-5, 50, 30), windChill(-5, 30));
});

test('mountain estimate: colder, freezing level and cloud at the summit', () => {
  const e = mountainEstimate({ t: 12, rh: 85, wind: 20, fromM: 300, toM: 2500 });
  near(e.temp, 12 - 6.5 * 2.2, 1e-9, 'temp');
  assert.ok(e.inCloud, 'humid air reaches its dew point before 2500 m');
  near(e.freezingLevel, 300 + 12000 / 6.5, 1e-9, 'freezing level');
  assert.ok(e.humidity <= 100);
  const dry = mountainEstimate({ t: 25, rh: 30, fromM: 500, toM: 1500 });
  assert.equal(dry.inCloud, false);
});

test('Open-Meteo URL carries the point, elevation and variables', () => {
  const u = new URL(forecastUrl({ lat: 43.20272, lon: -4.82128, elevation: 1953 }));
  assert.equal(u.hostname, 'api.open-meteo.com');
  assert.equal(u.searchParams.get('latitude'), '43.2027');
  assert.equal(u.searchParams.get('elevation'), '1953');
  assert.ok(u.searchParams.get('hourly').includes('relative_humidity_2m'));
  assert.ok(u.searchParams.get('daily').includes('precipitation_probability_max'));
  assert.equal(new URL(forecastUrl({ lat: 1, lon: 2 })).searchParams.has('elevation'), false);
});

test('weather codes in Spanish', () => {
  assert.deepEqual(describe(0), ['Despejado', 'sol']);
  assert.equal(describe(95)[0], 'Tormenta');
  assert.equal(describe(1234)[0], 'Sin datos');
});

test('summary builds days, 48 hours and hiker warnings', () => {
  const time = Array.from({ length: 72 }, (_, i) => new Date(Date.now() + (i - 1) * 3600e3).toISOString().slice(0, 16));
  const h = (v) => Array(72).fill(v);
  const data = {
    elevation: 1953,
    daily: {
      time: ['2026-12-04', '2026-12-05'], weather_code: [95, 2], temperature_2m_max: [8, 34], temperature_2m_min: [-3, 20],
      precipitation_probability_max: [80, 10], precipitation_sum: [12, 0], wind_gusts_10m_max: [75, 20],
      relative_humidity_2m_max: [99, 60], relative_humidity_2m_min: [80, 30], sunrise: ['', ''], sunset: ['', ''],
    },
    hourly: { time, temperature_2m: h(1), relative_humidity_2m: h(90), dew_point_2m: h(0), precipitation_probability: h(70), precipitation: h(1), weather_code: h(61), wind_speed_10m: h(20), wind_gusts_10m: h(40) },
  };
  const s = summarize(data);
  assert.equal(s.days.length, 2);
  assert.equal(s.hours.length, 48);
  const text = s.warnings.map((w) => w.text).join(' | ');
  assert.match(text, /Tormentas hoy/);
  assert.match(text, /Rachas de hasta 75 km\/h hoy/);
  assert.match(text, /Heladas hoy/);
  assert.match(text, /Calor mañana/);
  assert.doesNotMatch(text, /lluvia del 80/, 'storm warning replaces the rain warning');
});

test('day names', () => {
  assert.equal(dayName('2026-12-04'), 'el viernes');
});

test('external links: Google Maps, directions and Wikiloc box', () => {
  assert.equal(googleMapsUrl(43.2, -4.8), 'https://www.google.com/maps/search/?api=1&query=43.20000,-4.80000');
  assert.match(googleDirectionsUrl(43.2, -4.8), /destination=43.20000,-4.80000$/);
  const w = new URL(wikilocUrl(43.2, -4.8, 5));
  const [s, wLon] = w.searchParams.get('sw').split(',').map(Number);
  const [n, e] = w.searchParams.get('ne').split(',').map(Number);
  assert.ok(s < 43.2 && n > 43.2 && wLon < -4.8 && e > -4.8);
  near(n - s, 10 / 111.32, 0.001, 'box height');
});
