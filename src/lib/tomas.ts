// Tomas del pipeline Blender → Higgsfield (/higgsfield-pipeline/tomas.csv).
// Hoy cada toma muestra la vista de Blender; cuando llegue la imagen final de Higgsfield
// (con personas en uniforme) se reemplaza el archivo public/img/tomas/Txx.jpg con el mismo nombre
// y se cambia estado a "final". Las salas aún vacías no se publican hasta tener su final.
// foco: posición vertical del recorte 21:9 en la página de carrera (por defecto, el centro).
export type Toma = { src: string; alt: string; estado: "vista" | "final"; foco?: string };

const t = (id: string, alt: string, estado: Toma["estado"] = "vista", foco?: string): Toma => ({ src: `/img/tomas/${id}.jpg`, alt, estado, foco });

export const TOMAS = {
  T03: t("T03", "Corte y costura en el taller textil", "final", "85%"),
  T05: t("T05", "Rodaje en el plató de Luz", "final", "55%"),
  T05foto: t("T05-foto", "Sesión de fotos en el plató de Luz", "final", "80%"),
  T08: t("T08", "Taller de fabricación digital", "final", "75%"),
  T12: t("T12", "Control de acceso desde el metro, 7:00", "final"),
  T15: t("T15", "Dibujo con modelo en el taller de Pigmento", "final", "78%"),
  T16: t("T16", "Llegada al edificio por la calle, con la sobreventana cinética", "final"),
  T17: t("T17", "La plaza bajo el volumen de Onda al mediodía", "final"),
  T18: t("T18", "Terraza ajardinada de Onda al atardecer", "final"),
  T19: t("T19", "Bajada al metro con las líneas de la Supergráfica", "final"),
  T20: t("T20", "Vista aérea del edificio con la sobreventana"), // sin personas por diseño; la web usa G-aerea-avila
  T21: t("T21", "Sala de ensayo de Onda", "final"),
  T24: t("T24", "El Ágora en día de puertas abiertas", "final"),
  T27: t("T27", "Taller de dibujo de Pigmento", "final"),
  T29: t("T29", "Taller de máquinas de Materia", "final"),
  T31: t("T31", "Salón de cerámica y hornos de Materia", "final"),
  T35: t("T35", "Sala de foley de Onda", "final"),
  T37: t("T37", "Sala de mezcla de Onda", "final"),
  T39: t("T39", "Laboratorio de juegos de Código", "final"),
  T40: t("T40", "Laboratorio de robótica de Código", "final"),
  T41: t("T41", "Taller de soldadura de placas de Código", "final"),
  T49: t("T49", "Pasillo de Luz a primera hora", "final"),
  T50: t("T50", "Tótem de ruta con lector de carnet", "final"),
  T51: t("T51", "Aula de clase", "final"),
  T52: t("T52", "Pozo de luz con la gráfica de la temporada", "final"),
  T25: t("T25", "Sala de diseño gráfico digital de Pigmento", "final"),
  T26: t("T26", "Sala de tutorías de Publicidad", "final"),
  T28: t("T28", "Taller de grabado e imprenta de Pigmento", "final"),
  T30: t("T30", "Carpintería y maquetas de Materia", "final"),
  T32: t("T32", "Sala de animación y posproducción de Luz", "final"),
  T33: t("T33", "Sala de mapping de Luz", "final"),
  T34: t("T34", "Plató B de Luz", "final"),
  T36: t("T36", "Laboratorio de electroacústica de Onda", "final"),
  T38: t("T38", "Sala inmersiva de Código", "final"),
  T44: t("T44", "Sala de conferencias", "final"),
  T45: t("T45", "Sala de exposiciones", "final"),
  T46: t("T46", "Admisión", "final"),
  T47: t("T47", "Servicio médico", "final"),
  T48: t("T48", "Tienda UM", "final"),
  LUZ609: t("LUZ-609", "Sala de trabajo de Luz", "final"),
  V06: t("V06", "Exterior de Materia", "final"),
  V08: t("V08", "Ágora con el pozo de luz", "final"),
  V13: t("V13", "Terraza de Código", "final"),
  V14: t("V14", "Terraza de Luz frente al Ávila", "final"),
  V22: t("V22", "Gradas de la bajada al metro", "final"),
  V25: t("V25", "Lavado de serigrafía en el taller de Pigmento", "final"),
} satisfies Record<string, Toma>;

// Taller donde se ve cada carrera (por nombre de carrera). Las 23 tienen foto.
export const TOMA_CARRERA: Record<string, Toma> = {
  "Artes Visuales": TOMAS.T15,
  "Ilustración": TOMAS.T27,
  "Diseño Gráfico": TOMAS.T25,
  "Publicidad": TOMAS.T26,
  "Gráfica y Estampa": TOMAS.T28,
  "Arquitectura": TOMAS.T30,
  "Indumentaria y Textil": TOMAS.T03,
  "Fabricación Digital": TOMAS.T08,
  "Fotografía": TOMAS.T05foto,
  "Audiovisual y Cine": TOMAS.T05,
  "Animación": TOMAS.T32,
  "Mapping y VJing": TOMAS.T33,
  "Diseño de Iluminación": TOMAS.T34,
  "Arte Sonoro": TOMAS.T36,
  "Arte Generativo": TOMAS.T38,
  "Diseño Industrial": TOMAS.T29,
  "Escultura": TOMAS.T31,
  "Producción Musical": TOMAS.T37,
  "Diseño Sonoro y Foley": TOMAS.T35,
  "Acústica": TOMAS.T21,
  "Diseño de Videojuegos": TOMAS.T39,
  "Arte y Tecnología": TOMAS.T40,
  "Diseño de Interacción": TOMAS.T41,
};

// Fotos de taller por facultad (sección «Del taller al Tiraje»).
export const TOMAS_FACULTAD: Record<string, Toma[]> = {
  pigmento: [TOMAS.V25, TOMAS.T27, TOMAS.T28],
  materia: [TOMAS.T29, TOMAS.T31, TOMAS.T30],
  luz: [TOMAS.T34, TOMAS.T33, TOMAS.LUZ609],
  onda: [TOMAS.T21, TOMAS.T35, TOMAS.T37],
  codigo: [TOMAS.T40, TOMAS.T41, TOMAS.T39],
};
