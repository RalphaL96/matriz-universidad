export type FacId = "pigmento" | "materia" | "luz" | "onda" | "codigo";
export type Tecnica = "PIG" | "MAT" | "LUZ" | "OND" | "COD";

export type Carrera = {
  slug: string;
  nombre: string;
  talleres: { nombre: string; detalle: string }[];
  resumen: string;
};

export type Facultad = {
  id: FacId;
  tec: Tecnica;
  n: string;
  nombre: string;
  verbo: string;
  color: string;
  /** Nivel de los talleres y de las aulas, como en edificio/fuente/zones.py; `donde` va en frases después de «en». */
  nivel: string;
  aulas: string;
  donde: string;
  tecnica: string;
  instrumento: string;
  instrumentoDetalle: string;
  intro: string;
  carreras: Carrera[];
  maquinas: { nombre: string; detalle: string; nivel: 1 | 2 }[];
  render: string;
  fotos: string[];
};

const s = (t: string) =>
  t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const car = (nombre: string, resumen: string, talleres: [string, string][]): Carrera => ({
  slug: s(nombre),
  nombre,
  resumen,
  talleres: talleres.map(([nombre, detalle]) => ({ nombre, detalle })),
});

export const FACULTADES: Facultad[] = [
  {
    id: "pigmento", tec: "PIG", n: "01", nombre: "Pigmento", verbo: "imprime", color: "#F644B9", nivel: "N1", aulas: "N2", donde: "los niveles N1 y N2",
    tecnica: "Trama de semitono", instrumento: "La plancha", instrumentoDetalle: "Serigrafía, offset y riso",
    intro: "Serigrafía, grabado, ilustración, pintura y diseño gráfico. Cinco carreras que trabajan sobre una misma plancha.",
    carreras: [
      car("Artes Visuales", "Pintura y dibujo como forma de pensar con la mano.", [["Pintura", "Óleo y acrílico"], ["Dibujo", "Grafito, tinta y modelo"]]),
      car("Diseño Gráfico", "La letra, la retícula y la página como sistema.", [["Tipografía", "Letra, retícula y texto"], ["Edición", "Libro, revista y pliego"]]),
      car("Publicidad", "Ideas que salen a la calle y a los medios.", [["Cartel", "Gran formato y calle"], ["Campaña", "Concepto y medios"]]),
      car("Ilustración", "Imagen que cuenta una historia.", [["Narrativa", "Libro álbum y cómic"], ["Color plano", "Gouache y digital"]]),
      car("Gráfica y Estampa", "Imprimir es repetir con intención.", [["Serigrafía", "Pantalla y rasqueta"], ["Grabado", "Metal, madera y linóleo"]]),
    ],
    maquinas: [
      { nombre: "Serigrafía", detalle: "6 mesas e insoladora", nivel: 1 },
      { nombre: "Riso", detalle: "2 duplicadoras", nivel: 1 },
      { nombre: "Offset", detalle: "1 prensa de pliego", nivel: 2 },
      { nombre: "Grabado en metal", detalle: "2 tórculos", nivel: 2 },
      { nombre: "Plotter de corte", detalle: "1 equipo", nivel: 1 },
    ],
    render: "/img/tomas/G-taller-pigmento.jpg",
    fotos: ["PIG-L3", "PIG-L2", "PIG-L4", "PIG-L5"],
  },
  {
    id: "materia", tec: "MAT", n: "02", nombre: "Materia", verbo: "moldea", color: "#F45340", nivel: "PB", aulas: "E2 y E3", donde: "el pabellón de planta baja",
    tecnica: "Axonometría y achurado", instrumento: "El molde", instrumentoDetalle: "Vaciado, molde y modelado",
    intro: "Escultura, diseño industrial, arquitectura, textil y fabricación digital. Cinco carreras que piensan en volumen.",
    carreras: [
      car("Escultura", "La forma que ocupa un lugar.", [["Fundición", "Bronce y arena"], ["Talla", "Piedra y madera"]]),
      car("Diseño Industrial", "Objetos que se usan y se fabrican.", [["Prototipos", "Del boceto al modelo"], ["Madera", "Ebanistería y mueble"]]),
      car("Arquitectura", "El espacio a escala.", [["Maquetas", "Escala y volumen"], ["Estructura", "Carga, apoyo y sistema"]]),
      car("Indumentaria y Textil", "El cuerpo como molde.", [["Patronaje", "Molde, corte y costura"], ["Telar", "Tejido y fibra"]]),
      car("Fabricación Digital", "Del archivo a la pieza.", [["CNC y láser", "Corte y fresado"], ["Impresión 3D", "Filamento y resina"]]),
    ],
    maquinas: [
      { nombre: "Cortadora láser", detalle: "2 equipos de 130 × 90 cm", nivel: 1 },
      { nombre: "Impresión 3D", detalle: "8 impresoras", nivel: 1 },
      { nombre: "Torno", detalle: "2 tornos de metal", nivel: 2 },
      { nombre: "Horno de fundición", detalle: "1 horno de crisol", nivel: 2 },
      { nombre: "Fresadora CNC", detalle: "1 router de 2 × 1 m", nivel: 2 },
    ],
    render: "/img/tomas/G-taller-materia.jpg",
    fotos: ["MAT-L3", "MAT-L2", "MAT-L4", "MAT-L5"],
  },
  {
    id: "luz", tec: "LUZ", n: "03", nombre: "Luz", verbo: "proyecta", color: "#FCDE3D", nivel: "N5", aulas: "N6", donde: "los niveles N5 y N6",
    tecnica: "Píxel LED", instrumento: "La lente", instrumentoDetalle: "Cámara, óptica y exposición",
    intro: "Fotografía, cine, animación, mapping e iluminación. Cinco carreras que trabajan con la luz.",
    carreras: [
      car("Fotografía", "Ver, medir la luz y revelar.", [["Plató", "Retrato y estudio"], ["Laboratorio", "Revelado y copia"]]),
      car("Audiovisual y Cine", "Contar con imagen en movimiento.", [["Rodaje", "Cámara, foco y equipo"], ["Montaje", "Edición y color"]]),
      car("Animación", "Dar vida cuadro a cuadro.", [["Stop motion", "Cuadro a cuadro"], ["Animación 3D", "Modelado y render"]]),
      car("Mapping y VJing", "Imagen sobre volumen y en vivo.", [["Caja negra", "Proyección en volumen"], ["Visuales en vivo", "Imagen en tiempo real"]]),
      car("Diseño de Iluminación", "La luz como material del espacio.", [["Luz escénica", "Teatro y concierto"], ["Luz arquitectónica", "LED, fachada y espacio"]]),
    ],
    maquinas: [
      { nombre: "Plató", detalle: "2 sets con flashes", nivel: 1 },
      { nombre: "Cuarto oscuro", detalle: "8 ampliadoras", nivel: 1 },
      { nombre: "Cámaras de cine", detalle: "4 kits de rodaje", nivel: 2 },
      { nombre: "Proyectores", detalle: "6 de 10.000 lúmenes", nivel: 2 },
      { nombre: "Consola de luces", detalle: "1 consola DMX", nivel: 1 },
    ],
    render: "/img/tomas/G-taller-luz.jpg",
    fotos: ["LUZ-L2", "LUZ-L3", "LUZ-L4", "LUZ-L5"],
  },
  {
    id: "onda", tec: "OND", n: "04", nombre: "Onda", verbo: "suena", color: "#4490FE", nivel: "N3", aulas: "N4", donde: "los niveles N3 y N4",
    tecnica: "Barras de ecualizador", instrumento: "El oscilador", instrumentoDetalle: "Señal, síntesis y onda",
    intro: "Producción musical, diseño sonoro, acústica y arte sonoro. Cuatro carreras que trabajan con el aire.",
    carreras: [
      car("Producción Musical", "Componer con el estudio.", [["Síntesis", "Módulos y secuencia"], ["Mezcla", "Estudio y máster"]]),
      car("Diseño Sonoro y Foley", "El sonido de la imagen.", [["Foley", "Sonido para imagen"], ["Posproducción", "Edición y diálogo"]]),
      car("Acústica", "Medir y dar forma a una sala.", [["Medición", "Respuesta de una sala"], ["Difusores", "Control del espacio"]]),
      car("Arte Sonoro", "Escuchar como obra.", [["Instalación", "Sonido en el espacio"], ["Escucha", "Campo y grabación"]]),
    ],
    maquinas: [
      { nombre: "Estudio de grabación", detalle: "1 sala y control", nivel: 2 },
      { nombre: "Sala de mezcla", detalle: "2 cabinas", nivel: 1 },
      { nombre: "Sala de foley", detalle: "1 sala con fosos", nivel: 1 },
      { nombre: "Grabadoras de campo", detalle: "10 kits", nivel: 1 },
      { nombre: "Sintetizadores modulares", detalle: "3 racks", nivel: 2 },
    ],
    render: "/img/tomas/G-taller-onda.jpg",
    fotos: ["OND-L3", "OND-L2", "OND-L4", "OND-L5"],
  },
  {
    id: "codigo", tec: "COD", n: "05", nombre: "Código", verbo: "programa", color: "#49DE78", nivel: "N7", aulas: "N8", donde: "los niveles N7 y N8",
    tecnica: "Teselas de Truchet", instrumento: "La instrucción", instrumentoDetalle: "Programación creativa",
    intro: "Arte generativo, interacción, videojuegos y arte y tecnología. Cuatro carreras que escriben reglas.",
    carreras: [
      car("Arte Generativo", "La regla como pincel.", [["Plotter", "Dibujo por máquina"], ["Shaders", "Imagen por código"]]),
      car("Diseño de Interacción", "Interfaces que se prueban con personas.", [["Interfaces", "Pantalla y gesto"], ["Pruebas", "Con usuarios reales"]]),
      car("Diseño de Videojuegos", "Reglas que se juegan.", [["Motores", "Mundo y física"], ["Mecánicas", "Regla y juego"]]),
      car("Arte y Tecnología", "El cuerpo, el sensor y la respuesta.", [["Sensores", "Cuerpo y respuesta"], ["Realidad mixta", "XR y espacio"]]),
    ],
    maquinas: [
      { nombre: "Plotters", detalle: "4 plotters de pluma", nivel: 1 },
      { nombre: "Laboratorio XR", detalle: "8 visores", nivel: 1 },
      { nombre: "Electrónica", detalle: "12 puestos con soldador", nivel: 1 },
      { nombre: "Robótica", detalle: "2 brazos", nivel: 2 },
      { nombre: "Granja de render", detalle: "16 nodos", nivel: 2 },
    ],
    render: "/img/tomas/G-taller-codigo.jpg",
    fotos: ["COD-L3", "COD-L5", "COD-L2", "COD-L4"],
  },
];

export const fac = (id: string) => FACULTADES.find((f) => f.id === id);
export const facByTec = (t: Tecnica) => FACULTADES.find((f) => f.tec === t)!;

export type Prueba = { n: number; fecha: string; img?: string; nota?: string; critica?: string };
export type Obra = {
  slug: string;
  titulo: string;
  alumno: string;
  facultad: FacId;
  carrera: string;
  anio: number;
  resumen: string;
  portada: string;
  pieza?: string;
  ficha: [string, string][];
  matriz?: { fecha: string; img: string; nota: string };
  pruebas: Prueba[];
  /** Autor abierto a encargos o empleo: lo usan los filtros de Obra y la página Aliados. */
  disponible?: boolean;
  tutor?: string;
};

/** Técnica de una obra, leída de su ficha. */
export const tecnicaDe = (o: Obra) => o.ficha.find(([k]) => k === "Técnica")?.[1] ?? "";

const pl = (n: number) => `/img/obra/pl_p${String(n).padStart(2, "0")}.jpg`;
const fechasPliegos = ["12 sep", "15 sep", "19 sep", "26 sep", "03 oct", "08 oct", "10 oct", "17 oct", "24 oct", "29 oct", "05 nov", "12 nov", "19 nov", "26 nov"];

export const OBRAS: Obra[] = [
  {
    slug: "doce-pliegos-de-un-mismo-bosque",
    titulo: "Doce pliegos de un mismo bosque",
    alumno: "Mariana Colmenares",
    facultad: "pigmento",
    carrera: "Gráfica y Estampa",
    anio: 2027,
    resumen: "Un bosque dibujado una sola vez e impreso doce veces. Cada pliego registra cómo el rosa y el negro se acercan hasta coincidir.",
    portada: "/img/taller/PIG-L3.jpg",
    pieza: "/img/obra/pl_tiraje.jpg", disponible: true, tutor: "Prof. Carmen Ledezma",
    ficha: [["Técnica", "Serigrafía a dos tintas"], ["Papel", "Algodón 300 g, 50 × 70 cm"], ["Edición", "12 ejemplares"], ["Taller", "Serigrafía · PIG-101"], ["Tutora", "Prof. Carmen Ledezma"], ["Pruebas", "14 en 11 semanas"]],
    matriz: { fecha: "05 sep", img: "/img/obra/pl_matriz.jpg", nota: "Dibujo a lápiz sobre acetato" },
    pruebas: fechasPliegos.map((fecha, i) => ({
      n: i + 1, fecha, img: pl(i + 1),
      critica: i === 8 ? "El registro del negro se corre 2 mm hacia arriba. Prueba con la escuadra de registro en la esquina inferior y baja la presión de la rasqueta." : i === 13 ? "El registro ya coincide. Puedes tirar la edición completa." : undefined,
    })),
  },
  { slug: "colada-en-cera-perdida", titulo: "Colada en cera perdida", alumno: "Andrés Pérez Lugo", facultad: "materia", carrera: "Escultura", anio: 2027, resumen: "Nueve intentos de colar una misma forma en bronce, desde la cera hasta la pátina.", portada: "/img/taller/MAT-L3.jpg", tutor: "Prof. Ramón Aguilera", ficha: [["Técnica", "Fundición a la cera perdida"], ["Material", "Bronce"], ["Taller", "Fundición · MAT-005"], ["Pruebas", "9"]], pruebas: [] },
  { slug: "rodaje-en-la-terraza", titulo: "Rodaje en la terraza", alumno: "Valentina Rincón", facultad: "luz", carrera: "Audiovisual y Cine", anio: 2027, resumen: "Un cortometraje rodado al atardecer en la terraza de Luz, frente al Ávila.", portada: "/img/taller/LUZ-L2.jpg", disponible: true, tutor: "Prof. Elena Mujica", ficha: [["Técnica", "Cortometraje"], ["Duración", "12 min"], ["Taller", "Platós · nivel N5"], ["Pruebas", "22"]], pruebas: [] },
  { slug: "archivo-de-pasos-de-caracas", titulo: "Archivo de pasos de Caracas", alumno: "Samuel Guédez", facultad: "onda", carrera: "Diseño Sonoro y Foley", anio: 2027, resumen: "Pasos grabados en 40 suelos de la ciudad y vueltos a hacer en la sala de foley.", portada: "/img/taller/OND-L3.jpg", disponible: true, tutor: "Prof. Tomás Briceño", ficha: [["Técnica", "Grabación de campo y foley"], ["Duración", "38 min"], ["Taller", "Estudios · nivel N3"], ["Pruebas", "17"]], pruebas: [] },
  { slug: "laberinto-que-se-dibuja-solo", titulo: "Laberinto que se dibuja solo", alumno: "Isabel Contreras", facultad: "codigo", carrera: "Arte Generativo", anio: 2027, resumen: "Una instrucción que dibuja un laberinto distinto cada vez que alguien entra a la sala.", portada: "/img/taller/COD-L5.jpg", tutor: "Prof. Lucía Zambrano", ficha: [["Técnica", "Proyección generativa"], ["Código", "Truchet y sensores"], ["Taller", "Caja Negra · S1-02"], ["Pruebas", "31"]], pruebas: [] },
  { slug: "torno-y-silla-roja", titulo: "Torno y silla roja", alumno: "Diego Arocha", facultad: "materia", carrera: "Diseño Industrial", anio: 2027, resumen: "Una silla de acero torneado, probada en once versiones a escala real.", portada: "/img/taller/MAT-L2.jpg", disponible: true, tutor: "Prof. Ramón Aguilera", ficha: [["Técnica", "Torneado y soldadura"], ["Material", "Acero pintado"], ["Taller", "Fundición y metal · MAT-005"], ["Pruebas", "11"]], pruebas: [] },
  { slug: "cuaderno-de-la-quebrada", titulo: "Cuaderno de la quebrada", alumno: "Gabriela Urbaneja", facultad: "pigmento", carrera: "Gráfica y Estampa", anio: 2026, resumen: "Un libro de artista en serigrafía sobre una quebrada de Caracas, seguida desde el Ávila hasta donde la tapa el asfalto.", portada: "/img/taller/PIG-L2.jpg", disponible: true, tutor: "Prof. Carmen Ledezma", ficha: [["Técnica", "Serigrafía y encuadernación"], ["Papel", "Algodón 250 g, 24 × 32 cm"], ["Edición", "20 ejemplares"], ["Taller", "Serigrafía · PIG-101"], ["Pruebas", "11"]], pruebas: [] },
];
/** Obra de la egresada de ejemplo (portales.ts): su perfil público y su portal muestran esta. */
export const OBRA_EGRESADA = OBRAS[OBRAS.length - 1];
/** Número de pruebas: las de la bitácora o, si no está publicada, las de la ficha. */
export const nPruebas = (o: Obra) => o.pruebas.length || Number(o.ficha.find(([k]) => k === "Pruebas")?.[1]) || 0;

export type Sala = "Caja Negra" | "Ágora" | "Sala de exposiciones" | "Auditorio" | "Talleres";
export type Evento = {
  slug: string; dia: string; mes: string; fecha: string; tipo: string; titulo: string; fac: FacId;
  hora: string; lugar: string; sala: Sala; cupo: number; libres: number; resumen: string;
};
export const EVENTOS: Evento[] = [
  { slug: "mapping-fachada-agora", dia: "15", mes: "ENE", fecha: "Viernes 15 de enero de 2027", tipo: "Caja Negra", titulo: "Mapping sobre la fachada del Ágora", fac: "luz", hora: "18:00", lugar: "Plaza y Ágora", sala: "Caja Negra", cupo: 400, libres: 126, resumen: "La facultad Luz proyecta sobre la fachada del Ágora las pruebas del semestre, cuadro a cuadro, con sonido en vivo de Onda." },
  { slug: "pruebas-de-estado-grabado", dia: "22", mes: "ENE", fecha: "Viernes 22 de enero de 2027", tipo: "Exposición", titulo: "Pruebas de estado: grabado en metal", fac: "pigmento", hora: "17:00", lugar: "Sala de exposiciones · PB-02", sala: "Sala de exposiciones", cupo: 120, libres: 64, resumen: "Cada plancha se muestra con todos sus estados, del primer trazo al tiraje. La exposición sigue abierta dos semanas." },
  { slug: "escuchar-una-ciudad", dia: "29", mes: "ENE", fecha: "Viernes 29 de enero de 2027", tipo: "Conferencia", titulo: "Escuchar una ciudad: grabación de campo", fac: "onda", hora: "16:00", lugar: "Auditorio · S1-04", sala: "Auditorio", cupo: 220, libres: 31, resumen: "Una charla sobre cómo grabar Caracas: micrófonos, horarios y los cuarenta suelos del archivo de pasos." },
  { slug: "truchet-a-mano-y-a-maquina", dia: "05", mes: "FEB", fecha: "Viernes 5 de febrero de 2027", tipo: "Taller abierto", titulo: "Truchet a mano y a máquina", fac: "codigo", hora: "10:00", lugar: "Laboratorios de Código · nivel N7", sala: "Talleres", cupo: 30, libres: 9, resumen: "Un taller abierto al público para dibujar teselas de Truchet con lápiz y luego con el plotter del nivel N7." },
  { slug: "coladas-nueve-intentos", dia: "12", mes: "FEB", fecha: "Viernes 12 de febrero de 2027", tipo: "Exposición", titulo: "Coladas: nueve intentos de bronce", fac: "materia", hora: "17:00", lugar: "Sala de exposiciones · PB-02", sala: "Sala de exposiciones", cupo: 120, libres: 88, resumen: "Los nueve intentos de Andrés Pérez Lugo para colar una misma forma, ordenados del primero al último." },
];
export const evento = (slug: string) => EVENTOS.find((e) => e.slug === slug);
