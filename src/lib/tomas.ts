// Tomas del pipeline Blender → Higgsfield (/higgsfield-pipeline/tomas.csv).
// Hoy cada toma muestra la vista de Blender; cuando llegue la imagen final de Higgsfield
// (con personas en uniforme) se reemplaza el archivo public/img/tomas/Txx.jpg con el mismo nombre
// y se cambia estado a "final". Las salas aún vacías no se publican hasta tener su final.
export type Toma = { src: string; alt: string; estado: "vista" | "final" };

const t = (id: string, alt: string, estado: Toma["estado"] = "vista"): Toma => ({ src: `/img/tomas/${id}.jpg`, alt, estado });

export const TOMAS = {
  T12: t("T12", "Control de acceso desde el metro, 7:00"),
  T16: t("T16", "Llegada al edificio por la calle, con la sobreventana cinética"),
  T17: t("T17", "La plaza bajo el volumen de Onda al mediodía"),
  T18: t("T18", "Terraza ajardinada de Onda al atardecer"),
  T19: t("T19", "Bajada al metro con las líneas de la Supergráfica"),
  T20: t("T20", "Vista aérea del edificio con la sobreventana"),
  T21: t("T21", "Sala de ensayo de Onda"),
  T24: t("T24", "El Ágora en día de puertas abiertas"),
  T27: t("T27", "Taller de dibujo de Pigmento"),
  T29: t("T29", "Taller de máquinas de Materia"),
  T31: t("T31", "Salón de cerámica y hornos de Materia"),
  T35: t("T35", "Sala de foley de Onda"),
  T37: t("T37", "Sala de mezcla de Onda"),
  T39: t("T39", "Laboratorio de juegos de Código"),
  T40: t("T40", "Laboratorio de robótica de Código"),
  T41: t("T41", "Taller de soldadura de placas de Código"),
  T49: t("T49", "Pasillo de Luz a primera hora"),
  T50: t("T50", "Tótem de ruta con lector de carnet"),
  T51: t("T51", "Aula de clase"),
  T52: t("T52", "Pozo de luz con la gráfica de la temporada"),
} satisfies Record<string, Toma>;

// Taller donde se ve cada carrera (por nombre de carrera). Las que faltan esperan su toma final.
export const TOMA_CARRERA: Record<string, Toma> = {
  "Ilustración": TOMAS.T27,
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
  pigmento: [TOMAS.T27, TOMAS.T52, TOMAS.T51],
  materia: [TOMAS.T29, TOMAS.T31, TOMAS.T17],
  luz: [TOMAS.T49, TOMAS.T16, TOMAS.T20],
  onda: [TOMAS.T21, TOMAS.T35, TOMAS.T37],
  codigo: [TOMAS.T40, TOMAS.T41, TOMAS.T39],
};
