// Mountain weather maths and Open-Meteo helpers. Pure functions: no DOM, no network.
// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.

const A = 17.62;
const B = 243.12; // °C (Magnus coefficients, Sonntag 1990)

/** Dew point (°C) from temperature (°C) and relative humidity (%). */
export function dewPoint(t, rh) {
  if (!(rh > 0 && rh <= 100)) throw new RangeError('La humedad relativa debe estar entre 1 y 100 %.');
  const g = Math.log(rh / 100) + (A * t) / (B + t);
  return (B * g) / (A - g);
}

/** Relative humidity (%) from temperature and dew point (°C), capped at 100. */
export function relativeHumidity(t, td) {
  const rh = 100 * Math.exp((A * td) / (B + td) - (A * t) / (B + t));
  return Math.min(100, rh);
}

export const LAPSE_RATE = 6.5; // °C per 1000 m (standard atmosphere)
export const DEW_LAPSE = 2; // °C per 1000 m, approximate fall of the dew point with height

/** Temperature expected at another altitude with a lapse rate in °C/1000 m. */
export function tempAtAltitude(t, fromM, toM, lapse = LAPSE_RATE) {
  return t - (lapse * (toM - fromM)) / 1000;
}

/** Approximate height (m above the reading) of the cloud base: 125 m per °C of spread T − Td. */
export function cloudBase(t, td) {
  return Math.max(0, 125 * (t - td));
}

/** Wind chill (°C), Environment Canada / NWS formula. Only for T ≤ 10 °C and wind > 4.8 km/h. */
export function windChill(t, windKmh) {
  if (t > 10 || windKmh <= 4.8) return t;
  const v = windKmh ** 0.16;
  return 13.12 + 0.6215 * t - 11.37 * v + 0.3965 * t * v;
}

/** Heat index (°C), NOAA Rothfusz regression. Only meaningful from 27 °C and 40 % RH. */
export function heatIndex(t, rh) {
  if (t < 27 || rh < 40) return t;
  const f = (t * 9) / 5 + 32;
  const hi = -42.379 + 2.04901523 * f + 10.14333127 * rh - 0.22475541 * f * rh - 6.83783e-3 * f * f
    - 5.481717e-2 * rh * rh + 1.22874e-3 * f * f * rh + 8.5282e-4 * f * rh * rh - 1.99e-6 * f * f * rh * rh;
  return ((hi - 32) * 5) / 9;
}

/** Feels-like temperature combining wind chill and heat index. */
export const feelsLike = (t, rh, windKmh) => (t <= 10 ? windChill(t, windKmh) : heatIndex(t, rh));

/**
 * Estimates conditions at a target altitude from a reading lower down.
 * Returns temperature, dew point, humidity, feels-like, freezing level and whether the
 * target is likely inside the cloud (temperature at or below the dew point).
 */
export function mountainEstimate({ t, rh, wind = 0, fromM, toM }) {
  const td0 = dewPoint(t, rh);
  const tTop = tempAtAltitude(t, fromM, toM);
  const tdTop = Math.min(tTop, td0 - (DEW_LAPSE * (toM - fromM)) / 1000);
  const rhTop = relativeHumidity(tTop, tdTop);
  const base = fromM + cloudBase(t, td0);
  return {
    dewPoint: td0,
    temp: tTop,
    humidity: rhTop,
    feelsLike: feelsLike(tTop, rhTop, wind),
    freezingLevel: fromM + (t * 1000) / LAPSE_RATE,
    cloudBaseM: base,
    inCloud: toM >= base,
  };
}

// ---------- Open-Meteo ----------

export const HOURLY = ['temperature_2m', 'relative_humidity_2m', 'dew_point_2m', 'precipitation_probability', 'precipitation', 'weather_code', 'wind_speed_10m', 'wind_gusts_10m'];
export const DAILY = ['weather_code', 'temperature_2m_max', 'temperature_2m_min', 'precipitation_probability_max', 'precipitation_sum', 'wind_gusts_10m_max', 'relative_humidity_2m_max', 'relative_humidity_2m_min', 'sunrise', 'sunset'];

/** Forecast URL for a point; `elevation` (m) makes Open-Meteo correct the temperature for altitude. */
export function forecastUrl({ lat, lon, elevation }) {
  const q = new URLSearchParams({
    latitude: lat.toFixed(4), longitude: lon.toFixed(4),
    hourly: HOURLY.join(','), daily: DAILY.join(','),
    timezone: 'auto', forecast_days: '7', wind_speed_unit: 'kmh',
  });
  if (Number.isFinite(elevation)) q.set('elevation', String(Math.round(elevation)));
  return `https://api.open-meteo.com/v1/forecast?${q}`;
}

const WMO = {
  0: ['Despejado', 'sol'], 1: ['Casi despejado', 'sol'], 2: ['Nubes y claros', 'nube-sol'], 3: ['Cubierto', 'nube'],
  45: ['Niebla', 'niebla'], 48: ['Niebla con escarcha', 'niebla'],
  51: ['Llovizna débil', 'lluvia'], 53: ['Llovizna', 'lluvia'], 55: ['Llovizna intensa', 'lluvia'],
  56: ['Llovizna helada', 'lluvia'], 57: ['Llovizna helada intensa', 'lluvia'],
  61: ['Lluvia débil', 'lluvia'], 63: ['Lluvia', 'lluvia'], 65: ['Lluvia fuerte', 'lluvia'],
  66: ['Lluvia helada', 'lluvia'], 67: ['Lluvia helada fuerte', 'lluvia'],
  71: ['Nieve débil', 'nieve'], 73: ['Nieve', 'nieve'], 75: ['Nieve fuerte', 'nieve'], 77: ['Granizo fino', 'nieve'],
  80: ['Chubascos débiles', 'lluvia'], 81: ['Chubascos', 'lluvia'], 82: ['Chubascos fuertes', 'lluvia'],
  85: ['Chubascos de nieve', 'nieve'], 86: ['Chubascos de nieve fuertes', 'nieve'],
  95: ['Tormenta', 'tormenta'], 96: ['Tormenta con granizo', 'tormenta'], 99: ['Tormenta con granizo fuerte', 'tormenta'],
};

/** Spanish label and icon kind for a WMO weather code. */
export const describe = (code) => WMO[code] ?? ['Sin datos', 'nube'];

/**
 * Turns an Open-Meteo response into days and warnings for hikers.
 * Warnings: storms, rain probability ≥ 60 %, gusts ≥ 60 km/h, frost, heat.
 */
export function summarize(data) {
  const d = data.daily;
  const days = d.time.map((date, i) => ({
    date,
    code: d.weather_code[i],
    label: describe(d.weather_code[i])[0],
    icon: describe(d.weather_code[i])[1],
    tMax: d.temperature_2m_max[i],
    tMin: d.temperature_2m_min[i],
    rainProb: d.precipitation_probability_max[i],
    rain: d.precipitation_sum[i],
    gust: d.wind_gusts_10m_max[i],
    rhMax: d.relative_humidity_2m_max?.[i],
    rhMin: d.relative_humidity_2m_min?.[i],
    sunrise: d.sunrise[i],
    sunset: d.sunset[i],
  }));
  const warnings = [];
  days.forEach((day, i) => {
    const when = i === 0 ? 'hoy' : i === 1 ? 'mañana' : dayName(day.date);
    if ([95, 96, 99].includes(day.code)) warnings.push({ level: 'alto', text: `Tormentas ${when}: evita crestas y cumbres por la tarde.` });
    else if (day.rainProb >= 60) warnings.push({ level: 'medio', text: `Probabilidad de lluvia del ${day.rainProb} % ${when}: lleva impermeable y revisa los vados.` });
    if (day.gust >= 60) warnings.push({ level: 'alto', text: `Rachas de hasta ${Math.round(day.gust)} km/h ${when}: peligro en zonas expuestas.` });
    if (day.tMin <= 0) warnings.push({ level: 'medio', text: `Heladas ${when} (mínima ${Math.round(day.tMin)} °C): posible hielo en sendas.` });
    if (day.tMax >= 32) warnings.push({ level: 'medio', text: `Calor ${when} (máxima ${Math.round(day.tMax)} °C): sal temprano y lleva agua de sobra.` });
  });
  const h = data.hourly;
  const now = Date.now();
  const startIdx = Math.max(0, h.time.findIndex((t) => new Date(t).getTime() >= now - 3600e3));
  const hours = h.time.slice(startIdx, startIdx + 48).map((time, k) => {
    const i = startIdx + k;
    return {
      time,
      temp: h.temperature_2m[i],
      rh: h.relative_humidity_2m[i],
      dew: h.dew_point_2m[i],
      rainProb: h.precipitation_probability[i],
      rain: h.precipitation[i],
      wind: h.wind_speed_10m[i],
      gust: h.wind_gusts_10m[i],
      code: h.weather_code[i],
    };
  });
  return { days, hours, warnings: warnings.slice(0, 6), elevation: data.elevation };
}

const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export function dayName(isoDate) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return `el ${DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]}`;
}

// ---------- Station record: last 7 days and next 7 days ----------

export const HISTORY_DAILY = ['temperature_2m_max', 'temperature_2m_min', 'precipitation_sum', 'wind_gusts_10m_max', 'relative_humidity_2m_max', 'relative_humidity_2m_min', 'weather_code'];

/**
 * One request per station: the 7 past days and today plus 6 more (Open-Meteo `past_days` + `forecast_days`).
 * Kept to two weeks on purpose, so the free service is not overused.
 */
export function historyUrl({ lat, lon, elevation }) {
  const q = new URLSearchParams({
    latitude: lat.toFixed(4), longitude: lon.toFixed(4),
    daily: HISTORY_DAILY.join(','), timezone: 'Europe/Madrid',
    past_days: '7', forecast_days: '7', wind_speed_unit: 'kmh',
  });
  if (Number.isFinite(elevation)) q.set('elevation', String(Math.round(elevation)));
  return `https://api.open-meteo.com/v1/forecast?${q}`;
}

/** Daily rows from a history response; `today` (YYYY-MM-DD) splits past from forecast. */
export function summarizeHistory(data, today) {
  const d = data.daily;
  return d.time.map((date, i) => ({
    date,
    past: date < today,
    today: date === today,
    tMax: d.temperature_2m_max[i],
    tMin: d.temperature_2m_min[i],
    rain: d.precipitation_sum[i],
    gust: d.wind_gusts_10m_max[i],
    rhMax: d.relative_humidity_2m_max?.[i],
    rhMin: d.relative_humidity_2m_min?.[i],
    label: describe(d.weather_code?.[i])[0],
  }));
}

/** Local date in Madrid as YYYY-MM-DD. */
export const madridToday = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(now);
