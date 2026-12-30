// Chips NFC del manual de marca. Cada chip se graba con /nfc/<id> y esa dirección no cambia nunca:
// para cambiar lo que abre un chip se edita esta tabla, no el chip.
import type { Grupo } from "./sonidos";

export type Chip = {
  id: string; folio: string; titulo: string; texto: string;
  /** conSonido: el video espera a que lo toquen, porque el navegador no deja sonar solo. */
  video?: { ancho: number; alto: number; conSonido?: boolean };
  /** Página para escuchar: grupos de la identidad sonora, o un solo sonido. */
  sonidos?: { grupos: Grupo[]; solo?: string };
  destino?: string; sigue: { href: string; texto: string };
};

export const CHIPS: Chip[] = [
  { id: "onda", folio: "2.04.4a", titulo: "El sonido de Onda", texto: "El UM se lee como una partitura: seis trazos, seis notas. Aquí lo toca un oscilador que nace recto y empieza a ondular.", sonidos: { grupos: ["voces"], solo: "F_OND" }, sigue: { href: "/facultades/onda", texto: "Facultad de Onda" } },
  { id: "firma", folio: "2.16.1", titulo: "La firma suena", texto: "Cada golpe cae en un cambio de imagen, y cada facultad suena cuando su técnica llena el signo.", video: { ancho: 1920, alto: 1080, conSonido: true }, sigue: { href: "/nfc/sonido", texto: "Todos los sonidos" } },
  { id: "sonido", folio: "2.16.3", titulo: "Cómo suena la matriz", texto: "El UM se lee como una partitura: seis trazos, seis notas. Toca un sonido y mira cómo se enciende.", sonidos: { grupos: ["molde", "taller", "voces"] }, sigue: { href: "/facultades/onda", texto: "Facultad de Onda" } },
  { id: "molde", folio: "2.16.4", titulo: "Molde", texto: "Madera y metal golpeados con mazo. Los timbres y avisos de todos los días en la universidad.", sonidos: { grupos: ["molde"] }, sigue: { href: "/nfc/taller", texto: "Taller" } },
  { id: "taller", folio: "2.16.5", titulo: "Taller", texto: "Prensa, rasero y barras de metal. La campaña, las funciones y los eventos de la universidad.", sonidos: { grupos: ["taller"] }, sigue: { href: "/nfc/voces", texto: "Las cinco voces" } },
  { id: "voces", folio: "2.16.6", titulo: "Las cinco voces", texto: "Cada facultad toca el motivo con su instrumento y al final pone la nota que falta.", sonidos: { grupos: ["voces"] }, sigue: { href: "/facultades", texto: "Las facultades" } },
  { id: "ruta", folio: "2.08b3", titulo: "Guía de ruta", texto: "La app te lleva del metro a tu aula.", destino: "/app/ruta", sigue: { href: "/app/ruta", texto: "Abrir la guía" } },
  { id: "tunel", folio: "3.10b", titulo: "El túnel de llegada", texto: "El recorrido visto desde la ventana del tren. Activa el sonido del video para oírlo.", video: { ancho: 1280, alto: 720 }, sigue: { href: "/edificio", texto: "El edificio" } },
  { id: "anden", folio: "3.10c", titulo: "La llegada al andén", texto: "El tren frena y la estación toma el color de la universidad.", video: { ancho: 1280, alto: 720 }, sigue: { href: "/edificio", texto: "El edificio" } },
  { id: "sobreventana", folio: "3.11.1d2", titulo: "La sobreventana", texto: "Cada facultad abre y cierra su fachada con el mecanismo de su técnica.", video: { ancho: 1280, alto: 720 }, sigue: { href: "/edificio", texto: "El edificio" } },
  { id: "ascensor", folio: "3.11.2b", titulo: "El viaje en ascensor", texto: "La cabina cambia de color al pasar por cada piso.", video: { ancho: 1280, alto: 720 }, sigue: { href: "/edificio", texto: "El edificio" } },
  { id: "empaque", folio: "3.16", titulo: "El empaque se arma", texto: "Matriz, Prueba y Tiraje: tres cajas que se llenan y se apilan.", video: { ancho: 1280, alto: 960 }, sigue: { href: "/admision", texto: "Admisión" } },
];
