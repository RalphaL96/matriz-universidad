import type { FacId } from "./data";

// Contenido de las secciones nuevas de la propuesta (S03, S10, S14 a S18).
// Prototipo de tesis: nombres, montos y fechas son de ejemplo y se cambian aquí, en un solo lugar.

export const DOCENTES: { nombre: string; fac: FacId; area: string }[] = [
  { nombre: "Prof. Carmen Ledezma", fac: "pigmento", area: "Serigrafía y grabado" },
  { nombre: "Prof. Julio Salcedo", fac: "pigmento", area: "Tipografía y edición" },
  { nombre: "Prof. Ramón Aguilera", fac: "materia", area: "Fundición y prototipos" },
  { nombre: "Prof. Inés Villalba", fac: "materia", area: "Patronaje y telar" },
  { nombre: "Prof. Elena Mujica", fac: "luz", area: "Rodaje y montaje" },
  { nombre: "Prof. Andrés Ugueto", fac: "luz", area: "Luz escénica" },
  { nombre: "Prof. Tomás Briceño", fac: "onda", area: "Foley y posproducción" },
  { nombre: "Prof. Sofía Herrera", fac: "onda", area: "Síntesis y mezcla" },
  { nombre: "Prof. Lucía Zambrano", fac: "codigo", area: "Arte generativo" },
  { nombre: "Prof. Gabriel Lander", fac: "codigo", area: "Interacción y sensores" },
];

// S08 · Admisión
export const CALENDARIO_2028: [string, string, string][] = [
  ["03 may", "Abren las postulaciones", "En línea, desde Postular"],
  ["31 jul", "Cierre de postulaciones", "Hasta las 23:59, hora de Caracas"],
  ["09 – 20 ago", "Entrevista y taller de prueba", "Un día en el taller de tu facultad"],
  ["27 ago", "Resultados", "En la app MATRIZ y por correo"],
  ["30 ago – 10 sep", "Inscripción", "Pago de inscripción y kit Matriz"],
  ["13 sep", "Inicio de clases", "Semana Matriz en el Ágora"],
];

export const REQUISITOS = [
  "Título de bachiller o constancia de último año",
  "Cédula de identidad",
  "Carpeta de diez piezas, en papel o en pantalla",
  "Foto tipo carnet",
];

export const CARPETA_EJEMPLOS: [string, string][] = [
  ["Pigmento", "Dibujos, carteles, una libreta de bocetos"],
  ["Materia", "Fotos de objetos, maquetas o prendas hechas por ti"],
  ["Luz", "Fotografías, un corto o una animación breve"],
  ["Onda", "Grabaciones, una mezcla o un paisaje sonoro"],
  ["Código", "Un sketch, un juego pequeño o un dibujo por reglas"],
];

export const FAQ: [string, string][] = [
  ["¿Necesito saber la técnica antes de entrar?", "No. La carpeta muestra cómo miras y cómo pruebas, no cuánto dominas. La técnica se aprende en el taller."],
  ["¿Puedo cambiar de carrera?", "Sí, dentro de la misma facultad al terminar el primer semestre. Entre facultades, al terminar el primer año."],
  ["¿Hay becas?", "Sí, por mérito y por necesidad. Puedes simular la tuya en Costos y becas."],
  ["¿Puedo visitar el edificio antes de postular?", "Sí. La visita guiada dura 90 minutos y sale del Ágora."],
];

// S10 · Costos y becas. Montos de ejemplo del prototipo, en dólares.
export const COSTOS = {
  moneda: "USD",
  inscripcion: 60,
  semestre: { pigmento: 420, materia: 480, luz: 480, onda: 460, codigo: 440 } as Record<FacId, number>,
  cuotas: 5,
  nota: "Montos de ejemplo del prototipo. Los definitivos los publica la Secretaría Académica.",
};

export const BECAS: { nombre: string; tipo: "mérito" | "necesidad"; cubre: number; requisito: string }[] = [
  { nombre: "Beca Tiraje", tipo: "mérito", cubre: 1, requisito: "Carpeta destacada en el taller de prueba" },
  { nombre: "Beca Prueba", tipo: "mérito", cubre: 0.5, requisito: "Promedio de bachillerato desde 17 puntos" },
  { nombre: "Beca Matriz", tipo: "necesidad", cubre: 1, requisito: "Estudio socioeconómico de la familia" },
  { nombre: "Media beca Matriz", tipo: "necesidad", cubre: 0.5, requisito: "Estudio socioeconómico de la familia" },
];

// S11 · Edificio
export const HORARIOS: [string, string][] = [
  ["Talleres", "Lunes a viernes · 7:00 a 21:00"],
  ["Sábados", "Talleres abiertos · 8:00 a 14:00"],
  ["Ágora y biblioteca", "Lunes a sábado · 7:00 a 20:00"],
  ["Visitas guiadas", "Martes, jueves y sábado"],
];
export const SEGURIDAD = [
  "Acceso con carnet en los torniquetes del Ágora y del metro",
  "Personal de seguridad en cada nivel y en el estacionamiento",
  "Certificación obligatoria antes de usar cada máquina",
  "Enfermería en planta baja durante todo el horario",
];
export const VISITAS = ["Martes 19 ene · 10:00", "Jueves 21 ene · 15:00", "Sábado 23 ene · 10:00", "Martes 26 ene · 10:00", "Jueves 28 ene · 15:00", "Sábado 30 ene · 10:00"];

// S14 · Familias
export const TESTIMONIOS: [string, string][] = [
  ["Lo que me convenció fue ver el taller donde iba a estar mi hija todos los días.", "Madre de una alumna de Pigmento"],
  ["Pudimos simular la beca antes de inscribirlo. Sabíamos cuánto íbamos a pagar.", "Padre de un alumno de Onda"],
];

// S15 y S16 · Egresados y Convocatorias
export type Convocatoria = { slug: string; tipo: "Empleo" | "Residencia" | "Concurso" | "Exposición"; titulo: string; quien: string; fac: FacId | "todas"; cierre: string; resumen: string; requisitos: string[] };
export const CONVOCATORIAS: Convocatoria[] = [
  { slug: "residencia-imprenta-del-ateneo", tipo: "Residencia", titulo: "Residencia de tres meses en un taller de imprenta", quien: "Aliado de Pigmento", fac: "pigmento", cierre: "20 ene 2027", resumen: "Tres meses con prensa y papel a cargo del taller, para desarrollar una edición de autor.", requisitos: ["Egresado de Pigmento", "Portafolio en MATRIZ", "Propuesta de una página"] },
  { slug: "disenador-de-iluminacion-teatro", tipo: "Empleo", titulo: "Diseñador de iluminación para temporada de teatro", quien: "Aliado de Luz", fac: "luz", cierre: "31 ene 2027", resumen: "Temporada de seis obras en Caracas. Contrato por temporada con opción a renovar.", requisitos: ["Egresado de Diseño de Iluminación", "Manejo de consola DMX"] },
  { slug: "concurso-cartel-caracas", tipo: "Concurso", titulo: "Concurso de cartel: Caracas a pie", quien: "Universidad Matriz", fac: "todas", cierre: "15 feb 2027", resumen: "Un cartel por persona sobre caminar la ciudad. Los diez finalistas se imprimen en riso y se exponen en el Ágora.", requisitos: ["Alumno, docente o egresado", "Formato 50 × 70 cm"] },
  { slug: "muestra-de-egresados-2027", tipo: "Exposición", titulo: "Muestra anual de egresados", quien: "Sala de exposiciones · PB-02", fac: "todas", cierre: "28 feb 2027", resumen: "Llamado abierto para la muestra de egresados de los últimos cinco años, en la sala de exposiciones de planta baja.", requisitos: ["Egresado de MATRIZ", "Una obra con bitácora publicada"] },
];
export const convocatoria = (slug: string) => CONVOCATORIAS.find((c) => c.slug === slug);

export const MENTORES = ["Una sesión al mes con un alumno de tu carrera", "Críticas abiertas en la semana Prueba", "Acceso a talleres los sábados con tu carnet de egresado"];

// S17 · Aliados
export const CAMINOS_ALIADO: { id: "talento" | "convenio" | "taller"; t: string; d: string }[] = [
  { id: "talento", t: "Buscar talento", d: "Encuentra egresados por técnica y disponibilidad, y contáctalos sin ver sus datos personales." },
  { id: "convenio", t: "Firmar un convenio", d: "Proyectos con alumnos, pasantías y encargos para el sexto semestre de cada carrera." },
  { id: "taller", t: "Alquilar un taller", d: "Máquinas y salas fuera del horario de clases, con un técnico de MATRIZ." },
];

// S18 · Sala de prensa
export const DATOS_CLAVE: [string, string][] = [
  ["5", "facultades, una por técnica"],
  ["23", "carreras de 8 semestres"],
  ["46", "talleres en un mismo edificio"],
  ["1", "método: matriz, prueba y tiraje"],
];
export const NOTAS_PRENSA: [string, string][] = [
  ["Ene 2027", "MATRIZ abre la Caja Negra con un mapping sobre el Ágora"],
  ["Dic 2026", "Admisión 2028: postulaciones del 3 de mayo al 31 de julio"],
  ["Nov 2026", "El Tiraje 2027 se publica con la bitácora completa de cada obra"],
];
export const VOCEROS: [string, string][] = [
  ["Rectorado", "Institución, método y edificio"],
  ["Decanato de cada facultad", "Carreras, talleres y obra"],
  ["Vinculación", "Aliados, convenios y egresados"],
];

// S03 · Elige tu matriz: seis preguntas; cada opción suma a una facultad y a una carrera.
export const PREGUNTAS: { p: string; o: [string, FacId, string][] }[] = [
  { p: "Tienes una tarde libre. ¿Qué haces?", o: [["Dibujo o pinto algo", "pigmento", "artes-visuales"], ["Arreglo o construyo algo", "materia", "diseno-industrial"], ["Salgo a tomar fotos", "luz", "fotografia"], ["Hago música o escucho discos", "onda", "produccion-musical"], ["Juego o programo algo", "codigo", "diseno-de-videojuegos"]] },
  { p: "¿Qué te gustaría que saliera de tus manos?", o: [["Un cartel o un libro", "pigmento", "diseno-grafico"], ["Una silla o una prenda", "materia", "indumentaria-y-textil"], ["Una película", "luz", "audiovisual-y-cine"], ["Una canción o un sonido", "onda", "diseno-sonoro-y-foley"], ["Una app o una instalación", "codigo", "diseno-de-interaccion"]] },
  { p: "¿Qué herramienta te llama más?", o: [["La plancha y la tinta", "pigmento", "grafica-y-estampa"], ["El molde y el torno", "materia", "escultura"], ["La cámara y la lente", "luz", "fotografia"], ["El micrófono y el sintetizador", "onda", "produccion-musical"], ["El teclado y el sensor", "codigo", "arte-y-tecnologia"]] },
  { p: "¿Dónde te imaginas trabajando?", o: [["En un estudio con mesas de dibujo", "pigmento", "ilustracion"], ["En un taller lleno de virutas", "materia", "fabricacion-digital"], ["En un set o un escenario", "luz", "diseno-de-iluminacion"], ["En una sala de grabación", "onda", "acustica"], ["Frente a varias pantallas", "codigo", "arte-generativo"]] },
  { p: "¿Qué te frustra menos repetir?", o: [["Imprimir hasta que el color coincida", "pigmento", "grafica-y-estampa"], ["Lijar hasta que la forma calce", "materia", "diseno-industrial"], ["Repetir una toma hasta que salga", "luz", "animacion"], ["Mezclar hasta que suene bien", "onda", "diseno-sonoro-y-foley"], ["Depurar hasta que corra", "codigo", "diseno-de-videojuegos"]] },
  { p: "¿Cómo quieres que la gente vea tu obra?", o: [["Colgada en una pared o en la calle", "pigmento", "publicidad"], ["Usándola con el cuerpo", "materia", "indumentaria-y-textil"], ["Proyectada sobre un edificio", "luz", "mapping-y-vjing"], ["Con los ojos cerrados", "onda", "arte-sonoro"], ["Tocándola en una pantalla", "codigo", "diseno-de-interaccion"]] },
];
