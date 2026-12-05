# Handoff · Nivel (antes Vereda)

Actualizado: 5 de diciembre de 2026 · rama `feat/nivel`

## Qué es

Nivel, by Xato: web gratuita e independiente de los 15 parques nacionales de España, con información de fuentes oficiales del Estado (Red de Parques Nacionales / MITECO, AEMET, IGN-CNIG). Es el paso previo a la app. Todavía **sin enlace a Xato Trailheads**: solo la firma «by Xato».

- Web: https://darkatov.github.io/nivel/ (GitHub Pages desde `main`)
- Sin build: HTML, CSS y módulos ES. `npm start` sirve en http://localhost:8080 y `npm test` pasa las pruebas.

## Qué se hizo en esta rama

1. **Cambio de nombre** de Vereda a Nivel, con firma «by Xato» en la cabecera, el pie y «Sobre Nivel». Logo nuevo con curvas de nivel.
2. **Fuentes oficiales destacadas**: franja en la portada y en cada parque con MITECO, AEMET, IGN y Guardia Civil/112.
3. **Estaciones de AEMET** (14 en el entorno de Picos, 7 dentro del parque): lista, capa del mapa, enlaces a sus observaciones oficiales (24 h y 7 días) y registro de dos semanas (7 días atrás y 7 adelante) con gráfica y tabla. Una sola petición por estación y hora, con caché en `localStorage`.
4. **Senderos oficiales**: los 31 PR-PNPE y GR-PNPE con código, dificultad, distancia, desnivel y duración, en un carrusel filtrable por dificultad. Inicio en el mapa cuando se conoce.
5. **Rutas de Wikiloc** en un segundo carrusel, marcando cuándo siguen un sendero oficial.
6. **Refugios** con botón «Reservar» al portal reservarefugios.com (8 de 9; Áliva por teléfono).
7. **Fauna**: 15 especies con foto (Wikipedia/Commons), probabilidad orientativa, dónde, cómo actuar y datos.
8. **Red segura**: 112, 062 (GREIM), AlertCops, oficinas y guardería del parque, centros de salud, bomberos y Guardia Civil, en lista y como capas activables del mapa.
9. **Planos**: mapa topográfico MTN del IGN en el visor, 9 recursos oficiales descargables (PDF, KMZ/SHP, MTN25, boletín de aludes) y **modo sin conexión**: PWA instalable y botón que guarda las teselas del parque (IGN, MTN o PNOA + relieve) y los datos.
10. **Turismo**: central de reservas de la Red de Parques, regulación de los Lagos, portales de Asturias, Cantabria y Castilla y León, y 11 concejos y municipios.

## Base de datos del proyecto

Todo lo nuevo está en `data/picos-de-europa/*.json`, versionado en el repo y validado por `tests/unit/datasets.test.js`. Cada archivo lleva su fuente y fecha de consulta. Para otro parque: crear `data/<id>/`, los mismos archivos y añadir el id en `src/datasets.js`.

## Decisiones

- **AEMET OpenData necesita API key**: no se puede poner en una web estática sin exponerla. Por eso el registro numérico viene de Open-Meteo (con la posición y altitud de la estación) y las medidas oficiales se enlazan en AEMET. Ver issue para traerlas con una GitHub Action.
- **Wikiloc no tiene API pública**: la selección es manual y la valoración se consulta en Wikiloc.
- **Probabilidad de ver fauna**: orientación propia, no dato oficial; está indicado en la web.
- **Ubicaciones** de salud, bomberos y Guardia Civil de OpenStreetMap; oficinas del parque de MITECO. La oficina de Posada de Valdeón está marcada como aproximada.

## Pendiente (ver issues)

- Observaciones oficiales de AEMET con API key mediante GitHub Action.
- Hecho: repositorio renombrado a `nivel`; la web está en https://darkatov.github.io/nivel/. La dirección antigua /vereda/ ya no funciona.
- Iconos PNG 192/512 para la instalación de la PWA en todos los móviles.
- Extender estaciones, senderos, fauna y red segura al resto de parques.
- Coordenadas de inicio para los senderos que aún no las tienen.
- Revisar con el parque las cifras del PR-PNPE 12 (la ficha oficial repite las del PR-PNPE 11).
- App móvil a partir de `data/` (después de terminar la web) y, más adelante, enlace con Xato Trailheads.

## Cómo probar

1. `npm test`
2. `npm start` y abrir http://localhost:8080/#/parque/picos-de-europa
3. Probar: capas del mapa, «Registro de 2 semanas», filtros de senderos, carruseles, «Guardar el parque» y, después, modo avión.

---

© 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados. Documento interno del proyecto Nivel.
