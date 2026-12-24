import type { FacId } from "./data";

// Datos de ejemplo de los portales de docente y de egresado (prototipo: nombres y cifras inventados).

export const DOCENTE = {
  nombre: "Carmen Ledezma", trato: "Prof. Carmen Ledezma", fac: "pigmento" as FacId,
  area: "Serigrafía y grabado", id: "UM-D-0112", taller: "Taller de serigrafía · PIG-101",
};

export type Alumno = { id: string; nombre: string; carrera: string; sem: number; pruebas: number; ultima: string; asist: number };
export const GRUPOS: { id: string; nombre: string; aula: string; horario: string; alumnos: Alumno[] }[] = [
  {
    id: "seri-2a", nombre: "Serigrafía II · sección A", aula: "PIG-101", horario: "Lun y mié · 10:30–12:30",
    alumnos: [
      { id: "a1", nombre: "Mariana Colmenares", carrera: "Gráfica y Estampa", sem: 8, pruebas: 14, ultima: "hoy", asist: 96 },
      { id: "a2", nombre: "José Rangel", carrera: "Diseño Gráfico", sem: 4, pruebas: 6, ultima: "ayer", asist: 88 },
      { id: "a3", nombre: "Lucía Paredes", carrera: "Gráfica y Estampa", sem: 4, pruebas: 9, ultima: "hace 3 días", asist: 92 },
      { id: "a4", nombre: "Daniel Ochoa", carrera: "Ilustración", sem: 4, pruebas: 3, ultima: "hace 9 días", asist: 71 },
      { id: "a5", nombre: "Ana Gómez", carrera: "Artes Visuales", sem: 5, pruebas: 7, ultima: "ayer", asist: 90 },
      { id: "a6", nombre: "Ricardo Lugo", carrera: "Publicidad", sem: 4, pruebas: 5, ultima: "hace 2 días", asist: 84 },
      { id: "a7", nombre: "Valeria Silva", carrera: "Diseño Gráfico", sem: 4, pruebas: 8, ultima: "hoy", asist: 100 },
      { id: "a8", nombre: "Gabriel Mora", carrera: "Ilustración", sem: 5, pruebas: 4, ultima: "hace 5 días", asist: 79 },
    ],
  },
  {
    id: "graba-3", nombre: "Grabado en metal III", aula: "PIG-102", horario: "Jue · 14:00–18:00",
    alumnos: [
      { id: "b1", nombre: "Paola Díaz", carrera: "Gráfica y Estampa", sem: 6, pruebas: 11, ultima: "ayer", asist: 94 },
      { id: "b2", nombre: "Héctor Blanco", carrera: "Artes Visuales", sem: 6, pruebas: 6, ultima: "hace 4 días", asist: 86 },
      { id: "b3", nombre: "Sofía Rivas", carrera: "Gráfica y Estampa", sem: 6, pruebas: 10, ultima: "hoy", asist: 97 },
    ],
  },
];

export type PorCriticar = { id: string; alumno: string; obra: string; slug?: string; prueba: number; fecha: string; img: string; nota: string; tiraje?: boolean; anterior?: string };
export const POR_CRITICAR: PorCriticar[] = [
  { id: "p1", alumno: "Mariana Colmenares", obra: "Doce pliegos de un mismo bosque", slug: "doce-pliegos-de-un-mismo-bosque", prueba: 15, fecha: "hoy 09:12", img: "/img/obra/pl_tiraje.jpg", nota: "Tiraje final: 12 pliegos en tres tintas sobre papel algodón.", tiraje: true, anterior: "P14: el registro del verde ya cierra. Prueba el tiraje completo." },
  { id: "p2", alumno: "Lucía Paredes", obra: "Herbario de la quebrada", prueba: 9, fecha: "ayer 17:40", img: "/img/obra/pl_p06.jpg", nota: "Subí la trama del fondo a 45 líneas. ¿Se pierde la hoja?", anterior: "P8: la tinta está muy cargada en la esquina." },
  { id: "p3", alumno: "José Rangel", obra: "Afiches de barrio", prueba: 6, fecha: "ayer 11:05", img: "/img/obra/pl_p03.jpg", nota: "Probé el rojo directo sin base blanca." },
  { id: "p4", alumno: "Valeria Silva", obra: "Rótulos de Catia", prueba: 8, fecha: "lun 15:20", img: "/img/obra/pl_p10.jpg", nota: "Separé la letra en dos pantallas para que no se empaste." },
  { id: "p5", alumno: "Ana Gómez", obra: "Retratos de la cola", prueba: 7, fecha: "lun 10:02", img: "/img/obra/pl_p12.jpg", nota: "Primera prueba con la insoladora 1. Expuse 90 s." },
  { id: "p6", alumno: "Sofía Rivas", obra: "Cobre y sal", prueba: 10, fecha: "dom 19:30", img: "/img/obra/pl_p08.jpg", nota: "Mordida de 12 minutos. Quiero el negro más profundo.", tiraje: true, anterior: "P9: falta un estado más en la zona baja." },
];

export const ETIQUETAS_CRITICA = ["Registro", "Carga de tinta", "Composición", "Color", "Papel", "Edición"];

export type Maquina = { id: string; nombre: string; estado: "libre" | "en uso" | "mantenimiento"; quien?: string; hasta?: string };
export const MAQUINAS: Maquina[] = [
  { id: "m1", nombre: "Pulpo de 6 estaciones", estado: "en uso", quien: "Valeria Silva", hasta: "12:00" },
  { id: "m2", nombre: "Pulpo de 4 estaciones", estado: "libre" },
  { id: "m3", nombre: "Insoladora 1", estado: "libre" },
  { id: "m4", nombre: "Insoladora 2", estado: "mantenimiento", hasta: "viernes" },
  { id: "m5", nombre: "Lavadero a presión", estado: "en uso", quien: "Lucía Paredes", hasta: "11:30" },
  { id: "m6", nombre: "Horno secador de túnel", estado: "libre" },
];

export const RESERVAS_POR_APROBAR = [
  { id: "r1", alumno: "Daniel Ochoa", maquina: "Pulpo de 6 estaciones", cuando: "Jue 14:00–16:00", motivo: "Su certificación es de nivel 1: el pulpo de 6 pide aprobación." },
  { id: "r2", alumno: "Gabriel Mora", maquina: "Insoladora 1", cuando: "Vie 09:00–09:30", motivo: "Primera reserva sin acompañante." },
  { id: "r3", alumno: "Ricardo Lugo", maquina: "Horno secador de túnel", cuando: "Vie 11:00–12:00", motivo: "Tiraje de 200 piezas fuera del horario de clase." },
];
export const CERTIFICACIONES_POR_FIRMAR = [
  { id: "c1", alumno: "José Rangel", tec: "Insoladora · nivel 1", detalle: "Hizo la inducción el lunes y expuso 3 pantallas sin fallas." },
  { id: "c2", alumno: "Paola Díaz", tec: "Pulpo de 6 estaciones · nivel 2", detalle: "Tiró 50 copias a cuatro tintas con registro dentro de 0,5 mm." },
];

export const AGENDA_DOCENTE = [
  { h: "08:00", t: "Taller abierto", d: "Guardia en PIG-101 · 6 alumnos reservados" },
  { h: "10:30", t: "Serigrafía II · sección A", d: "Taller PIG-101 · 8 alumnos", clase: "seri-2a" },
  { h: "14:00", t: "Crítica de tiraje", d: "Mariana Colmenares · Doce pliegos" },
  { h: "16:00", t: "Consejo de Facultad", d: "Decanato de Pigmento · PIG-213" },
];

// Egresado
export const EGRESADA = { nombre: "Gabriela Urbaneja", carrera: "Gráfica y Estampa", fac: "pigmento" as FacId, promocion: 2026, id: "UM-E-26-0388" };
export const ENCARGO_TIPOS = ["Ilustración editorial", "Serigrafía por encargo", "Carteles", "Talleres para niños", "Identidad para marcas"];
export type Encargo = { id: string; de: string; tipo: string; presupuesto: string; fecha: string; msg: string };
export const ENCARGOS: Encargo[] = [
  { id: "e1", de: "Editorial Los Pliegos", tipo: "Ilustración editorial", presupuesto: "$ 400 – 600", fecha: "hace 2 días", msg: "Buscamos portadas en serigrafía para una colección de poesía de cinco títulos." },
  { id: "e2", de: "Festival de Grabado de Caracas", tipo: "Talleres", presupuesto: "$ 150 por sesión", fecha: "hace 5 días", msg: "Queremos tres sesiones abiertas de estampado para el público del festival." },
  { id: "e3", de: "Café de la esquina (marca)", tipo: "Identidad para marcas", presupuesto: "A conversar", fecha: "hace 1 semana", msg: "Nos gustaría un empaque impreso a mano para una edición limitada." },
];
export const BENEFICIOS_EGRESADO = [
  ["Talleres los sábados", "Reserva con tu carnet; pagas la hora con el monedero"],
  ["Biblioteca", "Préstamo a domicilio de 3 libros"],
  ["Caja Negra", "Entrada libre a las funciones de la temporada"],
  ["Tienda UM", "15 % en papel, tintas y herramientas"],
] as const;
export const TALLER_EGRESADO = { precioHora: 6, maquinas: ["Pulpo de 6 estaciones", "Insoladora 1", "Prensa de grabado", "Riso de 2 tambores"], dias: ["Sáb 9 ene", "Sáb 16 ene", "Sáb 23 ene", "Sáb 30 ene"] };
