<h1 align="center">Vereda</h1>

<p align="center">
  Guía gratuita e independiente de los parques nacionales de España: mapa 3D con relieve, tiempo de montaña, calculadora, historia, refugios y visita responsable.<br>
  <a href="https://darkatov.github.io/vereda/"><strong>Abrir Vereda »</strong></a>
</p>

<p align="center">
  <a href="https://github.com/DARKATOV/vereda/actions/workflows/ci.yml"><img src="https://github.com/DARKATOV/vereda/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/parques-15-3e5a3a" alt="15 parques nacionales">
  <img src="https://img.shields.io/badge/licencia-todos%20los%20derechos%20reservados-d9822b" alt="Todos los derechos reservados">
</p>

> Vereda no es una web oficial ni está vinculada al Ministerio ni a los parques. Los datos oficiales se citan y enlazan en cada ficha.

## Qué ofrece

- **Los 15 parques de la Red**, cada uno con su apartado: perfil, datos oficiales (superficie, comunidad, declaración y normativa), mapa 3D y tiempo.
- **Picos de Europa, con ficha completa**: historia desde el Paleolítico hasta la ampliación de 2015, naturaleza, lugares clave, los 9 refugios con altitud, plazas, apertura y contacto, autobuses y oficinas de turismo.
- **Mapa 3D ampliable** con el relieve real, el mapa del Instituto Geográfico Nacional o la ortofoto PNOA, pantalla completa y vista en plano o en 3D.
- **Google Maps y Wikiloc**: desde cada punto del mapa se abre su ubicación, la ruta para llegar o las rutas de senderismo de la zona.
- **Tiempo de montaña** en el centro del parque, en cada refugio y en lugares clave: temperatura, humedad, probabilidad de lluvia, rachas y avisos para senderistas (tormentas, viento, heladas, calor), con una gráfica de 48 horas.
- **Calculadora de montaña**: con la temperatura y la humedad de donde estás, estima la temperatura, la humedad y la sensación térmica en la cumbre, la cota de hielo y si estarás dentro de la nube.
- **Visita responsable** en cada parque y enlace a la predicción de montaña oficial de AEMET y al 112.

## Fuentes y licencias de datos

| Qué | De dónde |
|---|---|
| Fichas, historia y refugios | Red de Parques Nacionales (MITECO), resumidos con palabras propias y enlazados |
| Tiempo | Open-Meteo (CC BY 4.0) |
| Mapa base y ortofoto | Instituto Geográfico Nacional (CC BY 4.0) |
| Relieve | Terrain Tiles, AWS Open Data |
| Situación de lugares | OpenStreetMap (ODbL) |

## Estructura

```text
index.html          Cabecera, contenedor y pie
styles.css          Diseño
src/
├── data/parks.js   Los 15 parques, con datos y fuentes oficiales
├── meteo.js        Punto de rocío, temperatura por altitud, sensación térmica, nubes, avisos (funciones puras)
├── links.js        Enlaces a Google Maps, Wikiloc y AEMET
├── map.js          Mapa 3D con MapLibre GL, IGN y relieve
├── weather.js      Previsión, gráfica y calculadora
├── views.js        Portada, ficha de parque y «Sobre Vereda»
└── main.js         Navegación
tests/unit/         Pruebas con node:test
```

## Desarrollo

```bash
npm start   # http://localhost:8080
npm test
```

## Derechos

© 2026 Antonio Leonardo Pérez Pereira. **Todos los derechos reservados.** El código es visible, pero no se concede licencia de uso, copia ni modificación. Consulta [LICENSE](LICENSE).
