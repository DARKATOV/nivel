<h1 align="center">Nivel</h1>

<p align="center"><em>by Xato</em></p>

<p align="center">
  Guía gratuita e independiente de los parques nacionales de España con información de fuentes oficiales del Estado: mapa 3D, estaciones de AEMET, senderos oficiales, refugios con reserva, fauna, red segura y uso sin conexión.<br>
  <a href="https://darkatov.github.io/vereda/"><strong>Abrir Nivel »</strong></a>
</p>

<p align="center">
  <a href="https://github.com/DARKATOV/vereda/actions/workflows/ci.yml"><img src="https://github.com/DARKATOV/vereda/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/parques-15-3e5a3a" alt="15 parques nacionales">
  <img src="https://img.shields.io/badge/licencia-todos%20los%20derechos%20reservados-d9822b" alt="Todos los derechos reservados">
</p>

> Nivel no es una web oficial ni está vinculada al Ministerio ni a los parques. Los datos oficiales se citan y enlazan en cada ficha.

## Qué ofrece

- **Los 15 parques de la Red**, cada uno con su apartado: perfil, datos oficiales (superficie, comunidad, declaración y normativa), mapa 3D y tiempo.
- **Picos de Europa, con ficha completa**: historia desde el Paleolítico hasta la ampliación de 2015, naturaleza, lugares clave, los 9 refugios con altitud, plazas, apertura y contacto, autobuses y oficinas de turismo.
- **Mapa 3D ampliable** con el relieve real, el mapa del Instituto Geográfico Nacional o la ortofoto PNOA, pantalla completa y vista en plano o en 3D.
- **Google Maps y Wikiloc**: desde cada punto del mapa se abre su ubicación, la ruta para llegar o las rutas de senderismo de la zona.
- **Tiempo de montaña** en el centro del parque, en cada refugio y en lugares clave: temperatura, humedad, probabilidad de lluvia, rachas y avisos para senderistas (tormentas, viento, heladas, calor), con una gráfica de 48 horas.
- **Calculadora de montaña**: con la temperatura y la humedad de donde estás, estima la temperatura, la humedad y la sensación térmica en la cumbre, la cota de hielo y si estarás dentro de la nube.
- **Visita responsable** en cada parque y enlace a la predicción de montaña oficial de AEMET y al 112.
- **Estaciones meteorológicas de AEMET** (14 en Picos de Europa) en lista y en el mapa, con enlace a sus observaciones oficiales y un registro de dos semanas: los 7 días anteriores y los 7 siguientes, pedido como mucho una vez por hora y estación.
- **Senderos oficiales** (PR-PNPE y GR-PNPE) en un carrusel con código, dificultad, distancia, desnivel y duración, filtrables por dificultad, y **rutas de Wikiloc** en un segundo carrusel.
- **Refugios con reserva en línea**, portales de turismo del parque, de las comunidades autónomas y de los concejos.
- **Fauna**: especies más vistas y más delicadas con foto, probabilidad orientativa de verlas, cómo actuar y datos.
- **Red segura**: 112, Guardia Civil (GREIM), oficinas y guardería del parque, centros de salud, bomberos y cuarteles, en lista y como capas del mapa.
- **Planos oficiales descargables**, mapa topográfico del IGN y **modo sin conexión**: la web se instala (PWA) y guarda el mapa del parque y sus datos en el dispositivo.

## Fuentes y licencias de datos

| Qué | De dónde |
|---|---|
| Fichas, historia, refugios, senderos, oficinas y planos | Red de Parques Nacionales (MITECO), resumidos con palabras propias y enlazados |
| Estaciones meteorológicas | AEMET (indicativo, altitud y posición de su ficha oficial) |
| Tiempo y registro de estaciones | Open-Meteo (CC BY 4.0) |
| Mapa base, MTN y ortofoto | Instituto Geográfico Nacional (CC BY 4.0) |
| Centros de salud, bomberos, Guardia Civil | OpenStreetMap (ODbL) |
| Fotos de fauna | Wikimedia Commons, vía Wikipedia (licencia de cada foto) |
| Reservas de refugios | reservarefugios.com (enlace) |
| Relieve | Terrain Tiles, AWS Open Data |
| Situación de lugares | OpenStreetMap (ODbL) |

## Estructura

```text
index.html          Cabecera, contenedor y pie
styles.css          Diseño
sw.js               Service worker: uso sin conexión y caché de mapas
manifest.webmanifest
data/               Base de datos del proyecto en JSON, una carpeta por parque
└── picos-de-europa/
    ├── senderos.json    31 itinerarios oficiales con código y dificultad
    ├── wikiloc.json     Rutas de Wikiloc
    ├── estaciones.json  14 estaciones de AEMET
    ├── seguridad.json   112, oficinas del parque, salud, bomberos y Guardia Civil
    ├── fauna.json       Especies, probabilidad de verlas y cómo actuar
    └── recursos.json    Planos descargables y portales de turismo
docs/HANDOFF.md     Estado del proyecto y siguientes pasos
src/
├── data/parks.js   Los 15 parques, con datos y fuentes oficiales
├── meteo.js        Punto de rocío, temperatura por altitud, sensación térmica, nubes, avisos (funciones puras)
├── links.js        Enlaces a Google Maps, Wikiloc y AEMET
├── map.js          Mapa 3D con MapLibre GL, IGN y relieve
├── weather.js      Previsión, gráfica y calculadora
├── views.js        Portada, ficha de parque y «Sobre Nivel»
├── sections.js     Apartados que salen de data/ (estaciones, senderos, fauna…)
├── stations.js     Registro de dos semanas de las estaciones
├── datasets.js     Carga de data/<parque>/*.json
├── offline.js      Service worker y descarga del mapa para usarlo sin conexión
└── main.js         Navegación
tests/unit/         Pruebas con node:test
```

## Desarrollo

```bash
npm start   # http://localhost:8080
npm test
```

## Derechos

© 2026 Antonio Leonardo Pérez Pereira. **Todos los derechos reservados.**

- El nombre **Nivel** (antes Vereda), el logotipo, el diseño, el código, los textos propios y las bases de datos de `data/` son propiedad exclusiva del titular.
- El código es visible, pero **no se concede licencia** de uso, copia, modificación ni distribución.
- Las bases de datos están protegidas también por el derecho del fabricante de bases de datos: no se permite extraerlas ni reutilizarlas, tampoco con scraping.
- **Minería de textos y datos y entrenamiento de IA reservados** (art. 67.3 RDL 24/2021 y art. 4.3 Directiva (UE) 2019/790).
- Los datos de terceros conservan sus licencias.

Condiciones completas en [LICENSE](LICENSE).
