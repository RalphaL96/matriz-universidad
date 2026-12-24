// Control de estudios del alumno (prototipo): lapsos, inscripción, pagos y constancias.
// Montos coherentes con COSTOS (Pigmento 420 USD por semestre en 5 cuotas, inscripción 60).
// Datos de la alumna para documentos del servidor (store.ts es de cliente).
export const TITULAR = { nombre: "Mariana Colmenares", carrera: "Gráfica y Estampa", semestre: 8, id: "UM-21-0417" };

export type Materia = { cod: string; nombre: string; uc: number; secciones: { s: string; horario: string; aula: string; prof: string; cupos: number }[]; nota?: number; tipo: "taller" | "teoría" | "común" };
export type Lapso = { id: string; nombre: string; semestre: number; estado: "cerrado" | "en curso" | "inscripción"; ventana?: string; materias: Materia[] };

const sec = (s: string, horario: string, aula: string, prof: string, cupos = 6) => ({ s, horario, aula, prof, cupos });
export const LAPSOS: Lapso[] = [
  { id: "2027-I", nombre: "2027-I", semestre: 6, estado: "cerrado", materias: [
    { cod: "PIG-601", nombre: "Taller avanzado de serigrafía", uc: 6, tipo: "taller", nota: 18, secciones: [sec("A", "Lun y mié · 10:30–14:30", "PIG-101", "Carmen Ledezma")] },
    { cod: "PIG-612", nombre: "Grabado en metal II", uc: 4, tipo: "taller", nota: 17, secciones: [sec("A", "Jue · 14:00–18:00", "PIG-102", "Ramón Aguilera")] },
    { cod: "TEO-604", nombre: "Historia de la imagen impresa", uc: 3, tipo: "teoría", nota: 19, secciones: [sec("B", "Mar · 08:00–10:00", "PIG-205", "Elena Machado")] },
    { cod: "COM-603", nombre: "Gestión de proyectos culturales", uc: 3, tipo: "común", nota: 16, secciones: [sec("C", "Vie · 10:00–12:00", "PIG-208", "Tomás Briceño")] },
  ] },
  { id: "2027-II", nombre: "2027-II", semestre: 7, estado: "en curso", materias: [
    { cod: "PIG-701", nombre: "Proyecto de grado I: matriz y pruebas", uc: 8, tipo: "taller", secciones: [sec("A", "Lun, mié y vie · 10:30–13:30", "PIG-101", "Carmen Ledezma")] },
    { cod: "PIG-715", nombre: "Edición y libro de artista", uc: 4, tipo: "taller", secciones: [sec("A", "Mar · 14:00–18:00", "PIG-102", "Lucía Bermúdez")] },
    { cod: "TEO-702", nombre: "Seminario de investigación", uc: 3, tipo: "teoría", secciones: [sec("A", "Jue · 08:00–10:00", "PIG-209", "Elena Machado")] },
    { cod: "COM-705", nombre: "Proyecto con aliado externo", uc: 4, tipo: "común", secciones: [sec("B", "Sáb · 08:00–12:00", "S1-08", "Vinculación")] },
  ] },
  { id: "2028-I", nombre: "2028-I", semestre: 8, estado: "inscripción", ventana: "Del 11 al 22 de enero", materias: [
    { cod: "PIG-801", nombre: "Proyecto de grado II: tiraje", uc: 8, tipo: "taller", secciones: [sec("A", "Lun, mié y vie · 10:30–13:30", "PIG-101", "Carmen Ledezma", 4), sec("B", "Lun, mié y vie · 15:00–18:00", "PIG-101", "Ramón Aguilera", 9)] },
    { cod: "PIG-810", nombre: "Exposición de grado", uc: 3, tipo: "taller", secciones: [sec("A", "Vie · 14:00–17:00", "PB-02", "Curaduría UM", 12)] },
    { cod: "PIG-822", nombre: "Risografía y autoedición", uc: 4, tipo: "taller", secciones: [sec("A", "Mar · 08:00–12:00", "PIG-102", "Lucía Bermúdez", 2), sec("B", "Jue · 14:00–18:00", "PIG-102", "Lucía Bermúdez", 0)] },
    { cod: "TEO-806", nombre: "Escritura sobre la propia obra", uc: 3, tipo: "teoría", secciones: [sec("A", "Mar · 14:00–16:00", "PIG-205", "Elena Machado", 7)] },
    { cod: "COM-808", nombre: "Práctica profesional", uc: 4, tipo: "común", secciones: [sec("A", "Horario del aliado", "—", "Vinculación", 20)] },
    { cod: "ELE-831", nombre: "Electiva: sonido para la imagen", uc: 2, tipo: "común", secciones: [sec("A", "Sáb · 09:00–11:00", "OND-307", "Tomás Briceño", 5)] },
  ] },
];
export const MAX_UC = 21;
export const RESUMEN = { indice: 17.6, ucAprobadas: 152, ucTotal: 180, solvente: false };

export type Cuota = { id: string; concepto: string; lapso: string; monto: number; vence: string; estado: "pagada" | "pendiente" | "vencida" | "en verificación"; ref?: string };
export const BECA = { nombre: "Beca de mérito académico", cubre: 30 };
export const CUOTA = Math.round((420 / 5) * (1 - BECA.cubre / 100) * 100) / 100; // 84 USD menos la beca
export const CUOTAS: Cuota[] = [
  { id: "q1", concepto: "Cuota 4 de 5", lapso: "2027-II", monto: CUOTA, vence: "2026-11-30", estado: "pagada", ref: "PM 0412-883107" },
  { id: "q2", concepto: "Cuota 5 de 5", lapso: "2027-II", monto: CUOTA, vence: "2026-12-15", estado: "vencida" },
  { id: "q3", concepto: "Inscripción", lapso: "2028-I", monto: 60, vence: "2027-01-22", estado: "pendiente" },
  { id: "q4", concepto: "Cuota 1 de 5", lapso: "2028-I", monto: CUOTA, vence: "2027-02-15", estado: "pendiente" },
  { id: "q5", concepto: "Cuota 2 de 5", lapso: "2028-I", monto: CUOTA, vence: "2027-03-15", estado: "pendiente" },
];
export const METODOS = ["Pago móvil", "Transferencia", "Tarjeta en caja", "Efectivo en caja"];

export type TipoConstancia = { id: string; nombre: string; uso: string; plazo: string; costo: number };
export const CONSTANCIAS: TipoConstancia[] = [
  { id: "estudio", nombre: "Constancia de estudio", uso: "Para trámites, becas externas o pasantías", plazo: "Al instante", costo: 0 },
  { id: "inscripcion", nombre: "Constancia de inscripción", uso: "Materias y horario del lapso en curso", plazo: "Al instante", costo: 0 },
  { id: "notas", nombre: "Notas certificadas", uso: "Todas las notas con firma de Control de Estudios", plazo: "3 días hábiles", costo: 10 },
  { id: "conducta", nombre: "Constancia de buena conducta", uso: "Para intercambios y visados", plazo: "2 días hábiles", costo: 0 },
];
export const constancia = (id: string) => CONSTANCIAS.find((x) => x.id === id);
