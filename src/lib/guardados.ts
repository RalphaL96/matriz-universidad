"use client";
import { useLocal } from "./store";
import { LIBROS } from "./biblioteca";

// Listas personales de la biblioteca: el alumno guarda libros del catálogo en listas con nombre.
// Las reservas del próximo ejemplar van aparte (um-bib-reservas).
export type Listas = Record<string, string[]>;
const ini = (q: string) => LIBROS.filter((b) => b.titulo.toLowerCase().includes(q)).map((b) => b.id).slice(0, 1);
export const LISTAS_INICIALES: Listas = {
  "Proyecto de grado": [...ini("grid systems"), ...ini("interacción del color"), ...ini("cámara lúcida")],
  "Para leer en vacaciones": [],
};
export function useListas() { return useLocal<Listas>("um-bib-listas", LISTAS_INICIALES); }
export function useReservasBib() { return useLocal<string[]>("um-bib-reservas", []); }
