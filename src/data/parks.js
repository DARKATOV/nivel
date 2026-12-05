// National parks of Spain. Facts come from the official pages of the Red de Parques Nacionales
// (Ministerio para la Transición Ecológica y el Reto Demográfico, MITECO), consulted on 2026-12-04;
// texts are summaries written for Nivel. Coordinates of places come from OpenStreetMap (ODbL).
// © 2026 Antonio Leonardo Pérez Pereira. Todos los derechos reservados.

export const CONSULTED = '4 de diciembre de 2026';
const MITECO = 'https://www.miteco.gob.es/es/red-parques-nacionales/nuestros-parques';

const ficha = (slug) => `${MITECO}/${slug}/ficha-tecnica.html`;

export const PARKS = [
  {
    id: 'picos-de-europa',
    name: 'Picos de Europa',
    region: 'Asturias, Cantabria y Castilla y León',
    provinces: 'Asturias, Cantabria y León',
    declared: 'Ley de 24 de julio de 1918 (Montaña de Covadonga)',
    reclassified: 'Ley 16/1995, de 30 de mayo; ampliado por Resolución de 4 de febrero de 2015',
    year: 1918,
    areaHa: 66030.36,
    center: [43.195, -4.869],
    zoom: 10.4,
    habitat: 'Alta montaña caliza y bosque atlántico',
    detailed: true,
    official: `${MITECO}/picos-europa.html`,
    sources: [
      ['Ficha técnica', ficha('picos-europa')],
      ['Historia', `${MITECO}/picos-europa/historia.html`],
      ['Servicios y refugios', `${MITECO}/picos-europa/guia-visitante/servicios-externos.html`],
      ['Visita virtual', `${MITECO}/picos-europa/visita-virtual.html`],
      ['Clima y seguimiento', 'https://www.miteco.gob.es/es/parques-nacionales-oapn/red-parques-nacionales/seguimiento/seguimiento-ecologico/red-seguimiento/picos.html'],
      ['Memoria anual 2012', 'https://www.miteco.gob.es/content/dam/miteco/es/parques-nacionales-oapn/red-parques-nacionales/parques-nacionales/Memoria%20Picos%202012_tcm30-70319.pdf'],
    ],
    contact: { address: 'C/ Arquitecto Reguera, 13, 33004 Oviedo (Asturias)', phone: '985 241 412', email: 'picos@pnpeu.es' },
    protections: ['Red Natura 2000: ZEC y ZEPA', 'Reserva de la Biosfera de la UNESCO (2003)'],
    profile: [
      'El parque se reparte entre Asturias, Cantabria y León, en plena Cordillera Cantábrica. Va desde los 59 m del fondo de sus valles hasta los 2.646 m de la Torre de Cerredo, la cumbre más alta de la cordillera, y reúne ecosistemas de bosque atlántico y de alta montaña.',
      'Lo forman tres macizos calizos, Occidental, Central y Oriental; en el Central están las cumbres más altas y el Naranjo de Bulnes. Tiene más de 66.000 hectáreas y su área de influencia socioeconómica llega a casi 134.000.',
      'Lo gestionan juntas las tres comunidades autónomas a través de un consorcio, y la dirección rota cada año entre ellas.',
    ],
    facts: [
      ['Superficie', '66.030 ha'],
      ['Altitud', 'de 59 m a 2.646 m'],
      ['Cumbre más alta', 'Torre de Cerredo, 2.646 m'],
      ['Declaración', '1918, primer parque nacional de España'],
      ['Área de influencia', '133.684 ha'],
      ['Reserva de la Biosfera', 'desde 2003'],
    ],
    history: [
      ['Hace 35.000–10.000 años', 'Las primeras personas, cazadoras, usan los abrigos rocosos; quedan muchos yacimientos con arte rupestre.'],
      ['Neolítico', 'Llegan la ganadería y la agricultura. Los pobladores viven en los valles y suben el ganado a los pastos de altura según la estación, una costumbre que ha modelado el paisaje.'],
      ['Siglos II–I a. C.', 'Astures y cántabros, pueblos de origen celta, resisten a Roma hasta que Augusto pacifica la zona tras diez años de guerra.'],
      ['Siglo VIII', 'Don Pelayo vence a las tropas musulmanas en la batalla de Covadonga, inicio de la Reconquista.'],
      ['Edad Media', 'Iglesias y monasterios ganan peso, nacen las pequeñas aldeas y se abren caminos alrededor de los Picos.'],
      ['1918', 'Con motivo del XII centenario de Covadonga se declara el Parque Nacional de la Montaña de Covadonga sobre el macizo de Peña Santa: el primer parque nacional español. Lo impulsó Pedro Pidal, marqués de Villaviciosa, promotor de la Ley de Parques Nacionales de 1916.'],
      ['1995', 'Las Cortes aprueban el 30 de mayo la ley que crea el Parque Nacional de los Picos de Europa, que suma los tres macizos tras décadas de peticiones.'],
      ['2003', 'La UNESCO lo declara Reserva de la Biosfera.'],
      ['2015', 'Se amplía el parque hasta su superficie actual.'],
    ],
    nature: [
      'El rebeco es su mamífero más característico: vive en roquedos y praderas de altura y baja al bosque en invierno. En total se han citado unas 60 especies de mamíferos, entre ellas el lobo, el corzo y, de forma ocasional, el oso pardo.',
      'Más de 100 especies de aves, como el urogallo, amenazado y ligado a los hayedos, el pito negro, el buitre leonado de los cortados y el águila real.',
      'Hayedos y robledales de roble albar cubren las laderas; el acebo da alimento y refugio a la fauna en invierno, y en las praderas de altura florecen gencianas como la gitanilla menuda.',
      'Los lagos Enol y Ercina, de origen glaciar, son las principales áreas recreativas. La Ruta del Cares, entre León y Asturias, es una de las sendas más conocidas y transitadas.',
    ],
    places: [
      { name: 'Lagos de Covadonga: Enol', kind: 'lago', lat: 43.27196, lon: -4.99162, note: 'Lago de origen glaciar. El acceso en vehículo está regulado en temporada alta: consulta la regulación vigente antes de subir.' },
      { name: 'Lago Ercina', kind: 'lago', lat: 43.26747, lon: -4.98096, note: 'Lago glaciar junto al Enol, principal área recreativa del parque.' },
      { name: 'Covadonga', kind: 'pueblo', lat: 43.30421, lon: -5.06154, note: 'Santuario y puerta de entrada a los Lagos.' },
      { name: 'Poncebos (Ruta del Cares)', kind: 'ruta', lat: 43.26178, lon: -4.83140, note: 'Extremo asturiano de la Ruta del Cares.' },
      { name: 'Caín de Valdeón (Ruta del Cares)', kind: 'ruta', lat: 43.21337, lon: -4.90524, note: 'Extremo leonés de la Ruta del Cares.' },
      { name: 'Bulnes', kind: 'pueblo', lat: 43.23682, lon: -4.82627, note: 'Aldea sin carretera, a pie o en funicular desde Poncebos.' },
      { name: 'Naranjo de Bulnes (Picu Urriellu)', kind: 'cumbre', lat: 43.20083, lon: -4.81770, note: 'La cumbre más conocida de los Picos; su nombre viene del tono anaranjado de la roca al sol.' },
      { name: 'Torre de Cerredo', kind: 'cumbre', lat: 43.19776, lon: -4.85287, elevation: 2646, note: 'Techo del parque y de la Cordillera Cantábrica (2.646 m).' },
      { name: 'Fuente Dé', kind: 'pueblo', lat: 43.14366, lon: -4.81151, note: 'Acceso cántabro al Macizo Central, con teleférico.' },
    ],
    refuges: [
      { name: 'Refugio Julián Delgado Úbeda (Vega de Urriellu)', massif: 'Central', elevation: 1953, beds: 90, open: 'Todo el año', services: 'Emisora de emergencia y comidas', booking: 'https://www.reservarefugios.com/es/refugios/vega-de-urriellu', phone: '985 92 52 00', email: 'info@picuurriellu.com', lat: 43.20272, lon: -4.82128 },
      { name: 'Refugio Diego Mella (Collado Jermoso)', massif: 'Central', elevation: 2050, beds: 40, open: 'Guarda de mayo a octubre', services: 'Emisora de emergencia', booking: 'https://www.reservarefugios.com/es/refugios/collado-jermoso', phone: '636 998 727', email: 'refugio@colladojermoso.com', lat: 43.17295, lon: -4.86918 },
      { name: 'Refugio José Ramón Lueje (Jou de los Cabrones)', massif: 'Central', elevation: 2034, beds: 24, open: 'De mayo a octubre', services: 'Emisora de emergencia', booking: 'https://www.reservarefugios.com/es/refugios/jou-de-los-cabrones', phone: '650 780 381', lat: 43.21490, lon: -4.85711, approx: true },
      { name: 'Refugio de La Terenosa (collado de Pandébano)', massif: 'Central', elevation: 1315, beds: 30, open: 'De mayo a octubre', services: 'Sin emisora ni comidas', booking: 'https://www.reservarefugios.com/es/refugios/terenosa', phone: '985 25 23 62 (Federación de Montaña)', lat: 43.22712, lon: -4.79273 },
      { name: 'Hotel de Áliva', massif: 'Central', elevation: 1666, beds: 70, open: 'De mayo a septiembre', services: 'Plazas en habitaciones', phone: '942 730 999 (verano) · 942 736 610 (resto del año)', lat: 43.16772, lon: -4.78683 },
      { name: 'Refugio Marqués de Villaviana (Vega de Ario)', massif: 'Occidental', elevation: 1630, beds: 44, open: 'Guarda de mayo a octubre', services: 'Emisora de emergencia y comidas', booking: 'https://www.reservarefugios.com/es/refugios/vega-de-ario', phone: '650 900 760', lat: 43.24294, lon: -4.92308 },
      { name: 'Refugio de Vegarredonda', massif: 'Occidental', elevation: 1410, beds: 68, open: 'Guarda todo el año', services: 'Emisora de emergencia y comidas', booking: 'https://www.reservarefugios.com/es/refugios/vegarredonda', phone: '985 92 29 52', lat: 43.23439, lon: -4.99290 },
      { name: 'Refugio de Vegabaño (Sajambre)', massif: 'Occidental', elevation: 1300, beds: 35, open: 'Cerrado de mediados de enero a marzo', services: '', booking: 'https://www.reservarefugios.com/es/refugios/vegabano', phone: '699 633 244', email: 'refugiopicos@gmail.com', lat: 43.16607, lon: -5.00496 },
      { name: 'Casetón de Ándara', massif: 'Oriental', elevation: 1725, beds: null, open: 'Consultar', services: '', booking: 'https://www.reservarefugios.com/es/refugios/caseton-de-andara', phone: '671 40 42 77 · 985 846 487', email: 'tenebreu@hotmail.es', lat: 43.21399, lon: -4.71211 },
    ],
    practical: [
      ['Reserva de refugios', 'Hay que reservar plaza antes de ir, llamando a cada refugio.'],
      ['Autobuses', 'ALSA cubre la zona y los Lagos (985 969 696); EASA, Oviedo–Cangas de Onís (985 031 966); Palombera, Santander–Panes–Liébana (942 88 06 11).'],
      ['Turismo', 'Infoasturias 902 30 02 02 · Cantabria 901 11 11 12 · Diputación de León 987 29 21 93 · Potes 942 73 07 87 · Onís 985 84 80 05.'],
    ],
  },
  park('ordesa', 'Ordesa y Monte Perdido', 'Aragón', 'Huesca', '16 de agosto de 1918', 'Ley 52/1982, de 13 de julio (reclasificación y ampliación)', 1918, 15696.2, [42.609, 0.023], 'Alta montaña pirenaica y cañones calizos'),
  park('teide', 'Teide', 'Canarias', 'Santa Cruz de Tenerife (Tenerife)', 'Decreto de 22 de enero de 1954', 'Ley 5/1981, de 25 de marzo', 1954, 18990, [28.267, -16.606], 'Alta montaña volcánica'),
  park('taburiente', 'Caldera de Taburiente', 'Canarias', 'Santa Cruz de Tenerife (La Palma)', 'Real Decreto de 6 de octubre de 1954', 'Ley 4/1981, de 25 de marzo', 1954, 4690, [28.721, -17.871], 'Caldera volcánica y pinar canario', {
    contact: { phone: '922 922 280', email: 'informacion.taburiente@gobiernodecanarias.org' },
    protections: ['ZEPA', 'Reserva de la Biosfera (2002)', 'Destino Starlight (2012)'],
  }),
  park('aiguestortes', "Aigüestortes i Estany de Sant Maurici", 'Cataluña', 'Lleida', 'Decreto de 21 de octubre de 1955', 'Ley 7/1988, de 30 de marzo', 1955, 14119, [42.571, 0.931], 'Alta montaña pirenaica y lagos glaciares', {
    contact: { phone: '973 696 189', email: 'info.aiguestortes@oapn.es' },
    protections: ['ZEPA (1988)', 'Ramsar (2006)', 'Sistema de Calidad Turística (Q)'],
  }),
  park('donana', 'Doñana', 'Andalucía', 'Huelva y Sevilla', 'Decreto 2412/1969, de 16 de octubre', 'Ley 91/1978, de 28 de diciembre', 1969, 54252, [36.969, -6.407], 'Marismas, dunas y cotos', {
    contact: { phone: '959 439 627', email: 'pndonana.csma@juntadeandalucia.es' },
    protections: ['Red Natura 2000', 'Reserva de la Biosfera (1981, ampliada en 2016)', 'Ramsar (1982)', 'Diploma del Consejo de Europa (1985)', 'Patrimonio Mundial de la UNESCO (1994)', 'Carta Europea de Turismo Sostenible (2006)', 'Lista Verde de la UICN (2015)'],
  }),
  park('daimiel', 'Tablas de Daimiel', 'Castilla-La Mancha', 'Ciudad Real', 'Decreto 1874/1973, de 28 de junio', 'Ley 25/1980, de 3 de mayo', 1973, 3030, [39.150, -3.711], 'Humedal manchego'),
  park('timanfaya', 'Timanfaya', 'Canarias', 'Las Palmas (Lanzarote)', 'Decreto 2615/1974, de 9 de agosto', 'Ley 6/1981, de 25 de marzo', 1974, 5107.5, [29.021, -13.775], 'Paisaje volcánico reciente'),
  park('garajonay', 'Garajonay', 'Canarias', 'Santa Cruz de Tenerife (La Gomera)', 'Ley 3/1981, de 25 de marzo', '', 1981, 3984, [28.130, -17.249], 'Laurisilva', {
    contact: { phone: '922 922 600', email: 'informacion.garajonay@gobiernodecanarias.org' },
    protections: ['ZEPA', 'Patrimonio Mundial de la UNESCO (1986)', 'Carta Europea de Turismo Sostenible (2008)', 'Reserva de la Biosfera (2012)'],
  }),
  park('cabrera', 'Archipiélago de Cabrera', 'Illes Balears', 'Illes Balears', 'Ley 14/1991, de 29 de abril', '', 1991, 90800.52, [39.165, 2.945], 'Parque marítimo-terrestre mediterráneo'),
  park('cabaneros', 'Cabañeros', 'Castilla-La Mancha', 'Ciudad Real y Toledo', '20 de noviembre de 1995', '', 1995, 40000, [39.431, -4.543], 'Bosque y monte mediterráneo', {
    official: 'https://www.miteco.gob.es/es/parques-nacionales-oapn/red-parques-nacionales/parques-nacionales/cabaneros.html',
    sources: [['Página del parque', 'https://www.miteco.gob.es/es/parques-nacionales-oapn/red-parques-nacionales/parques-nacionales/cabaneros.html']],
    areaNote: 'más de 40.000 ha',
    contact: { phone: '926 783 297', email: 'icabaneros@oapn.es' },
  }),
  park('sierra-nevada', 'Sierra Nevada', 'Andalucía', 'Granada y Almería', 'Ley 3/1999, de 11 de enero', '', 1999, 85883, [37.076, -3.106], 'Alta montaña mediterránea'),
  park('islas-atlanticas', 'Islas Atlánticas de Galicia', 'Galicia', '', 'Ley 15/2002, de 1 de julio', '', 2002, 8480, [42.199, -8.903], 'Parque marítimo-terrestre atlántico', { centerNote: 'Mapa centrado en las islas Cíes' }),
  park('guadarrama', 'Sierra de Guadarrama', 'Comunidad de Madrid y Castilla y León', 'Madrid y Segovia', 'Ley 7/2013, de 25 de junio', '', 2013, 33960, [40.888, -3.935], 'Alta montaña mediterránea'),
  park('sierra-de-las-nieves', 'Sierra de las Nieves', 'Andalucía', 'Málaga', 'Ley 9/2021, de 1 de julio', '', 2021, 22979.76, [36.676, -4.979], 'Pinsapar y montaña caliza'),
];

function park(slug, name, region, provinces, declared, reclassified, year, areaHa, center, habitat, extra = {}) {
  return {
    id: slug, name, region, provinces, declared, reclassified, year, areaHa, center, habitat,
    zoom: 10.5, detailed: false,
    official: `${MITECO}/${slug}.html`,
    sources: [['Ficha técnica', ficha(slug)]],
    ...extra,
  };
}

export const byId = (id) => PARKS.find((p) => p.id === id);

/** "66.030 ha": whole hectares with a dot as thousands separator (Spanish style). */
export const formatHa = (ha) => `${String(Math.round(ha)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} ha`;
