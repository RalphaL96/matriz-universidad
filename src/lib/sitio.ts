import { FACULTADES } from "./data";

// Navegación de la web (S01 de la propuesta). Un solo lugar para el menú, las puertas por perfil,
// el pie y el siguiente paso de cada página. Hallazgos 1, 5 y 6 de la auditoría.

/** Menú en el orden del recorrido del aspirante: Facultad → Obra → Admisión (hallazgo 6). */
export const MENU = [
  ["Facultades", "/facultades"], ["Obra", "/obra"], ["Admisión", "/admision"],
  ["Edificio", "/edificio"], ["Agenda", "/agenda"], ["Universidad", "/universidad"],
] as const;

/** «Información para»: seis puertas, cada una a una página pensada para ese perfil (hallazgo 1). */
export const PUERTAS = [
  ["Aspirantes", "/admision"], ["Familias", "/familias"], ["Alumnos y docentes", "/entrar"],
  ["Egresados", "/egresados"], ["Aliados", "/aliados"], ["Prensa", "/prensa"],
] as const;

/** Pie: cada enlace lleva a un destino distinto (hallazgo 5). Se comprueba en scripts/revisar-enlaces.mjs. */
export const PIE: { t: string; l: [string, string][] }[] = [
  { t: "Facultades", l: FACULTADES.map((f) => [f.nombre, `/facultades/${f.id}`]) },
  { t: "Admisión", l: [["Admisión 2028", "/admision"], ["Postular", "/admision/postular"], ["Costos y becas", "/admision/costos"], ["Elige tu matriz", "/elige"], ["Visita guiada", "/edificio#visita"]] },
  { t: "Comunidad", l: [["Tiraje y archivo", "/obra"], ["Convocatorias", "/convocatorias"], ["Egresados", "/egresados"], ["Aliados", "/aliados"], ["Biblioteca", "/biblioteca"]] },
  { t: "Universidad", l: [["Manifiesto y método", "/universidad"], ["Cómo suena", "/sonido"], ["Familias", "/familias"], ["Sala de prensa", "/prensa"], ["Agenda", "/agenda"], ["App MATRIZ", "/entrar"]] },
];

/** Siguiente paso al final de cada página (Parte II, «El siguiente paso en cada página»). */
export type Paso = { t: string; h: string };
export const SIGUIENTE: Record<string, [Paso, Paso?]> = {
  portada: [{ t: "Elige tu matriz", h: "/elige" }, { t: "Postular", h: "/admision/postular" }],
  admision: [{ t: "Postular", h: "/admision/postular" }, { t: "Agendar visita", h: "/edificio#visita" }],
  costos: [{ t: "Simular beca", h: "/admision/costos#simulador" }, { t: "Pagar inscripción", h: "/admision/costos#pago" }],
  edificio: [{ t: "Agendar visita", h: "/edificio#visita" }, { t: "Ver agenda", h: "/agenda" }],
  agenda: [{ t: "Agendar visita", h: "/edificio#visita" }, { t: "Elige tu matriz", h: "/elige" }],
  universidad: [{ t: "Sala de prensa", h: "/prensa" }, { t: "Admisión", h: "/admision" }],
  sonido: [{ t: "Conocer las facultades", h: "/facultades" }, { t: "Ver agenda", h: "/agenda" }],
  familias: [{ t: "Agendar visita", h: "/edificio#visita" }, { t: "Costos y becas", h: "/admision/costos" }],
  egresados: [{ t: "Mi perfil de obra", h: "/entrar?rol=egresado" }, { t: "Convocatorias", h: "/convocatorias" }],
  convocatorias: [{ t: "Mi perfil de obra", h: "/entrar?rol=egresado" }, { t: "Egresados", h: "/egresados" }],
  aliados: [{ t: "Buscar talento", h: "/obra?disponible=1" }, { t: "Enviar solicitud", h: "/aliados#solicitud" }],
  prensa: [{ t: "Descargar kit", h: "/prensa#kit" }, { t: "Pedir entrevista", h: "/prensa#entrevista" }],
  obra: [{ t: "Elige tu matriz", h: "/elige" }, { t: "Postular", h: "/admision/postular" }],
  biblioteca: [{ t: "Entrar a la app", h: "/entrar" }, { t: "Agenda", h: "/agenda" }],
};
