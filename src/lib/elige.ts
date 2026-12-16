import type { FacId } from "./data";

// Elige tu matriz: diez preguntas amplias, pensadas para alguien que todavía no sabe nada de arte ni de diseño.
// Ninguna pregunta nombra una facultad. Cada respuesta suma a las facultades (f) y a unos rasgos (r)
// que luego eligen la carrera dentro de la facultad.

export type Rasgo =
  | "mano" | "maquina" | "historia" | "espacio" | "sistema" | "vivo" | "calle" | "usar"
  | "obra" | "equipo" | "solo" | "repetir" | "cuerpo" | "medir" | "mirar" | "personas";

export type Opcion = { t: string; d?: string; f: Partial<Record<FacId, number>>; r?: Rasgo[] };
export type Pregunta =
  | { tipo: "una"; p: string; ayuda?: string; o: Opcion[] }
  | { tipo: "dos"; p: string; ayuda?: string; o: Opcion[] }
  | { tipo: "escala"; p: string; ayuda?: string; izq: Opcion; der: Opcion }
  | { tipo: "textura"; p: string; ayuda?: string; o: Opcion[] };

export const PREGUNTAS_10: Pregunta[] = [
  {
    tipo: "una", p: "Tienes un sábado libre. ¿Qué terminas haciendo sin darte cuenta?",
    o: [
      { t: "Rayando una libreta", d: "Dibujos, letras, garabatos en los márgenes", f: { pigmento: 3 }, r: ["mano", "solo"] },
      { t: "Arreglando o armando algo", d: "Una bici, un mueble, una prenda que ya no te queda", f: { materia: 3 }, r: ["mano", "usar"] },
      { t: "Grabando con el teléfono", d: "Fotos, videos, historias para tus amigos", f: { luz: 3 }, r: ["mirar", "historia"] },
      { t: "Con música", d: "Haciendo playlists, tocando, buscando sonidos", f: { onda: 3 }, r: ["vivo", "obra"] },
      { t: "Jugando o trasteando una app", d: "Descubriendo cómo funciona por dentro", f: { codigo: 3 }, r: ["sistema", "maquina"] },
    ],
  },
  {
    tipo: "una", p: "¿Qué te gusta más tener entre las manos?",
    o: [
      { t: "Papel y tinta", f: { pigmento: 3 }, r: ["mano"] },
      { t: "Madera, barro o tela", f: { materia: 3 }, r: ["mano", "cuerpo"] },
      { t: "Una cámara", f: { luz: 3 }, r: ["mirar"] },
      { t: "Un instrumento o unos audífonos", f: { onda: 3 }, r: ["vivo"] },
      { t: "Un teclado y un mouse", f: { codigo: 3 }, r: ["maquina", "sistema"] },
    ],
  },
  {
    tipo: "una", p: "Cuando ves una película, ¿en qué te fijas sin querer?",
    ayuda: "No hay respuesta correcta: es para saber qué te llama la atención.",
    o: [
      { t: "En el afiche y en los títulos", f: { pigmento: 3 }, r: ["calle"] },
      { t: "En la ropa, los objetos y los lugares", f: { materia: 2, luz: 1 }, r: ["espacio", "usar"] },
      { t: "En la luz y en cómo está encuadrada", f: { luz: 3 }, r: ["mirar", "espacio"] },
      { t: "En la música y en los sonidos", f: { onda: 3 }, r: ["historia"] },
      { t: "En los efectos y en cómo la hicieron", f: { codigo: 2, luz: 1 }, r: ["sistema", "maquina"] },
    ],
  },
  {
    tipo: "escala", p: "¿Prefieres hacer las cosas a mano o con ayuda de máquinas?",
    ayuda: "Mueve el punto. En MATRIZ hay de las dos cosas en todos los pisos.",
    izq: { t: "A mano", d: "Lápiz, gubia, aguja", f: { pigmento: 2, materia: 2 }, r: ["mano"] },
    der: { t: "Con máquinas", d: "Cámaras, consolas, código", f: { codigo: 2, luz: 1, onda: 1 }, r: ["maquina"] },
  },
  {
    tipo: "una", p: "Terminaste algo que hiciste. ¿Qué te gustaría escuchar?",
    o: [
      { t: "«Lo quiero colgar en mi pared»", f: { pigmento: 3 }, r: ["obra"] },
      { t: "«Lo quiero usar todos los días»", f: { materia: 3 }, r: ["usar"] },
      { t: "«Me hizo sentir algo»", f: { luz: 2, onda: 1 }, r: ["historia"] },
      { t: "«No paro de escucharlo»", f: { onda: 3 }, r: ["obra"] },
      { t: "«No puedo dejar de jugarlo»", f: { codigo: 3 }, r: ["sistema", "personas"] },
    ],
  },
  {
    tipo: "una", p: "¿Cómo te gusta trabajar?",
    o: [
      { t: "Solo, a mi ritmo", f: { pigmento: 2, codigo: 1 }, r: ["solo"] },
      { t: "Con una o dos personas de confianza", f: { materia: 2, onda: 1 }, r: ["equipo"] },
      { t: "En un equipo grande, cada quien en lo suyo", f: { luz: 3 }, r: ["equipo", "historia"] },
      { t: "Frente a público, en vivo", f: { onda: 2, luz: 1 }, r: ["vivo"] },
    ],
  },
  {
    tipo: "dos", p: "¿Qué te gustaría mejorar en el mundo?", ayuda: "Elige hasta dos.",
    o: [
      { t: "Que una idea se entienda en la calle", f: { pigmento: 2 }, r: ["calle"] },
      { t: "Que las cosas sean más cómodas o más bonitas", f: { materia: 2 }, r: ["usar"] },
      { t: "Que un lugar se sienta distinto", f: { materia: 1, luz: 1, onda: 1 }, r: ["espacio"] },
      { t: "Que una historia llegue a mucha gente", f: { luz: 2, pigmento: 1 }, r: ["historia"] },
      { t: "Que la tecnología sea más humana", f: { codigo: 2 }, r: ["personas", "cuerpo"] },
      { t: "Que se escuche lo que nadie escucha", f: { onda: 2 }, r: ["medir", "obra"] },
    ],
  },
  {
    tipo: "una", p: "¿Qué tipo de paciencia tienes?",
    o: [
      { t: "Repetir cien veces hasta que quede perfecto", f: { pigmento: 2, luz: 1 }, r: ["repetir"] },
      { t: "Esperar a que algo se seque, se enfríe o se cure", f: { materia: 3 }, r: ["mano"] },
      { t: "Escuchar con mucha atención los detalles", f: { onda: 3 }, r: ["medir"] },
      { t: "Probar, fallar y volver a probar rápido", f: { codigo: 3 }, r: ["sistema"] },
      { t: "Esperar la luz justa", f: { luz: 3 }, r: ["mirar"] },
    ],
  },
  {
    tipo: "textura", p: "Sin pensarlo mucho: ¿qué textura te atrae más?",
    ayuda: "Pasa el cursor o toca cada una para verla moverse.",
    o: [
      { t: "Puntos", f: { pigmento: 2 }, r: ["repetir"] },
      { t: "Pliegues", f: { materia: 2 }, r: ["espacio"] },
      { t: "Destellos", f: { luz: 2 }, r: ["mirar"] },
      { t: "Ondas", f: { onda: 2 }, r: ["vivo"] },
      { t: "Laberintos", f: { codigo: 2 }, r: ["sistema"] },
    ],
  },
  {
    tipo: "una", p: "Dentro de diez años, ¿dónde te ves?",
    o: [
      { t: "En mi estudio, haciendo y vendiendo mi obra", f: { pigmento: 2, materia: 1 }, r: ["obra", "solo"] },
      { t: "En un taller o una fábrica, creando productos", f: { materia: 3 }, r: ["usar", "maquina"] },
      { t: "En un rodaje o en un festival", f: { luz: 3 }, r: ["equipo", "historia"] },
      { t: "En un estudio de sonido o de gira", f: { onda: 3 }, r: ["vivo"] },
      { t: "En un laboratorio o una empresa de tecnología", f: { codigo: 3 }, r: ["sistema", "personas"] },
      { t: "No tengo idea, y está bien", f: { pigmento: 1, materia: 1, luz: 1, onda: 1, codigo: 1 } },
    ],
  },
];

// Qué rasgos pesan en cada carrera y cómo sería un martes cualquiera estudiándola, dicho sin jerga.
export const CARRERA_RASGOS: Record<string, { r: Rasgo[]; dia: string }> = {
  "artes-visuales": { r: ["mano", "obra", "solo"], dia: "Pintas y dibujas del natural por la mañana y en la tarde discutes tus cuadros con el grupo." },
  "diseno-grafico": { r: ["sistema", "calle", "repetir"], dia: "Diseñas la portada de un libro y la pruebas impresa en el taller de abajo." },
  "publicidad": { r: ["calle", "equipo", "historia"], dia: "Con tu equipo inventas una campaña y la pegas en la calle para ver cómo reacciona la gente." },
  "ilustracion": { r: ["historia", "mano", "solo"], dia: "Dibujas los personajes de un cuento y decides en qué escena se rompe el corazón." },
  "grafica-y-estampa": { r: ["mano", "repetir", "obra"], dia: "Preparas una plancha y tiras veinte copias iguales de una imagen tuya." },
  "escultura": { r: ["mano", "espacio", "obra"], dia: "Modelas en barro, haces el molde y ves cómo se cuela el bronce." },
  "diseno-industrial": { r: ["usar", "sistema", "maquina"], dia: "Dibujas una silla, haces la maqueta y la pruebas sentándote en ella." },
  "arquitectura": { r: ["espacio", "sistema", "medir"], dia: "Mides un lugar real del edificio y propones cómo cambiarlo con una maqueta." },
  "indumentaria-y-textil": { r: ["usar", "cuerpo", "mano"], dia: "Tomas medidas, cortas el patrón y coses una prenda que alguien se prueba." },
  "fabricacion-digital": { r: ["maquina", "usar", "sistema"], dia: "Dibujas una pieza en la computadora y la sacas de la impresora 3D o del láser." },
  "fotografia": { r: ["mirar", "solo", "repetir"], dia: "Sales a buscar la luz de la ciudad y en la tarde revelas en el cuarto oscuro." },
  "audiovisual-y-cine": { r: ["historia", "equipo", "mirar"], dia: "Ruedas una escena con tu equipo en la terraza del edificio y la montas al día siguiente." },
  "animacion": { r: ["historia", "repetir", "mano"], dia: "Dibujas doce cuadros para un segundo de movimiento y lo ves cobrar vida." },
  "mapping-y-vjing": { r: ["vivo", "espacio", "maquina"], dia: "Proyectas imágenes sobre la fachada del Ágora y las mueves al ritmo de la música." },
  "diseno-de-iluminacion": { r: ["espacio", "vivo", "medir"], dia: "Iluminas el escenario de la Caja Negra para que una obra cambie de ánimo." },
  "produccion-musical": { r: ["vivo", "obra", "maquina"], dia: "Grabas a una banda, mezclas la canción y decides qué suena primero." },
  "diseno-sonoro-y-foley": { r: ["historia", "mano", "medir"], dia: "Haces el sonido de unos pasos sobre grava para una película, con cosas de todos los días." },
  "acustica": { r: ["medir", "espacio", "sistema"], dia: "Mides cómo suena el auditorio y decides dónde poner paneles para que se escuche mejor." },
  "arte-sonoro": { r: ["obra", "espacio", "vivo"], dia: "Grabas sonidos de Caracas y armas una instalación para escucharlos en una sala vacía." },
  "arte-generativo": { r: ["sistema", "obra", "maquina"], dia: "Escribes unas reglas en código y dejas que la máquina dibuje mil variaciones." },
  "diseno-de-interaccion": { r: ["personas", "usar", "sistema"], dia: "Diseñas una app y ves a cinco personas usarla para saber dónde se pierden." },
  "diseno-de-videojuegos": { r: ["sistema", "historia", "equipo"], dia: "Inventas las reglas de un juego, lo programas con tu equipo y lo juegan tus compañeros." },
  "arte-y-tecnologia": { r: ["cuerpo", "vivo", "maquina"], dia: "Conectas un sensor a una pieza para que responda cuando alguien se acerca." },
};
