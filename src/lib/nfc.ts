// Chips NFC del manual de marca. Cada chip se graba con /nfc/<id> y esa dirección no cambia nunca:
// para cambiar lo que abre un chip se edita esta tabla, no el chip.
export type Chip = {
  id: string; folio: string; titulo: string; texto: string;
  video?: { ancho: number; alto: number };
  destino?: string; sigue: { href: string; texto: string };
};

export const CHIPS: Chip[] = [
  { id: "onda", folio: "2.04.4a", titulo: "El sonido de Onda", texto: "La voz de Onda, en la sección de facultades.", destino: "/sonido?s=voces", sigue: { href: "/facultades/onda", texto: "Facultad de Onda" } },
  // Todo el sonido vive en una sola interfaz, /sonido: el chip de Onda abre la misma página en la sección de facultades.
  { id: "sonido", folio: "2.16.7", titulo: "Cómo suena la matriz", texto: "Todos los sonidos de la universidad.", destino: "/sonido", sigue: { href: "/sonido", texto: "Abrir los sonidos" } },
  { id: "ruta", folio: "2.08b3", titulo: "Guía de ruta", texto: "La app te lleva del metro a tu aula.", destino: "/app/ruta", sigue: { href: "/app/ruta", texto: "Abrir la guía" } },
  { id: "tunel", folio: "3.10b", titulo: "El túnel de llegada", texto: "El recorrido visto desde la ventana del tren. Activa el sonido del video para oírlo.", video: { ancho: 1280, alto: 720 }, sigue: { href: "/edificio", texto: "El edificio" } },
  { id: "anden", folio: "3.10c", titulo: "La llegada al andén", texto: "El tren frena y la estación toma el color de la universidad.", video: { ancho: 1280, alto: 720 }, sigue: { href: "/edificio", texto: "El edificio" } },
  { id: "sobreventana", folio: "3.11.1d2", titulo: "La sobreventana", texto: "Cada facultad abre y cierra su fachada con el mecanismo de su técnica.", video: { ancho: 1280, alto: 720 }, sigue: { href: "/edificio", texto: "El edificio" } },
  { id: "ascensor", folio: "3.11.2b", titulo: "El viaje en ascensor", texto: "La cabina cambia de color al pasar por cada piso.", video: { ancho: 1280, alto: 720 }, sigue: { href: "/edificio", texto: "El edificio" } },
  { id: "empaque", folio: "3.16", titulo: "El empaque se arma", texto: "Matriz, Prueba y Tiraje: tres cajas que se llenan y se apilan.", video: { ancho: 1280, alto: 960 }, sigue: { href: "/admision", texto: "Admisión" } },
];
