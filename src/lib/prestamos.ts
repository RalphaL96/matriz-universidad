"use client";
// Préstamos de la biblioteca (prototipo). El registro vive en localStorage, así que el
// mostrador (web) y "Mis préstamos" (app) comparten los mismos datos en el mismo navegador.
// En la versión real lo guarda el sistema de la biblioteca y lo consultan los arcos.
import { LIBROS, type Ejemplar, type Libro } from "./biblioteca";
import { useLocal, ALUMNA } from "./store";

export type Alumno = { id: string; nombre: string; carrera: string; tipo: "estudiante" | "profesor" };
export const ALUMNOS: Alumno[] = [
  { id: ALUMNA.id, nombre: ALUMNA.nombre, carrera: ALUMNA.carrera, tipo: "estudiante" },
  { id: "UM-22-0133", nombre: "Diego Arismendi", carrera: "Fotografía", tipo: "estudiante" },
  { id: "UM-23-0588", nombre: "Valentina Urdaneta", carrera: "Diseño Industrial", tipo: "estudiante" },
  { id: "UM-21-0902", nombre: "Andrés Pérez Lugo", carrera: "Producción Musical", tipo: "estudiante" },
  { id: "UM-24-0047", nombre: "Camila Rengifo", carrera: "Diseño de Interacción", tipo: "estudiante" },
  { id: "UM-22-0761", nombre: "Luis Ángel Mendoza", carrera: "Cine y Animación", tipo: "estudiante" },
  { id: "UM-23-0215", nombre: "Isabel Quintero", carrera: "Ilustración", tipo: "estudiante" },
  { id: "UM-25-0390", nombre: "Gabriel Sucre", carrera: "Cerámica y Vidrio", tipo: "estudiante" },
  { id: "UM-P-0018", nombre: "Prof. Elena Machado", carrera: "Pigmento · Tipografía", tipo: "profesor" },
];
export const alumno = (id: string) => ALUMNOS.find((a) => a.id === id);

// Política de préstamo
export const POLITICA = {
  dias: 14, diasAltaDemanda: 7, diasProfesor: 30, maximo: 5, maximoProfesor: 10, renovaciones: 2, aviso: 3,
};
export const REGLAS: [string, string][] = [
  ["Plazo", "14 días · 7 si el título tiene reservas en espera · 30 para profesores"],
  ["Máximo", "5 libros a la vez · 10 para profesores"],
  ["Renovar", "2 veces desde la app, si nadie lo ha reservado y no está vencido"],
  ["Aviso", "La app avisa 3 días antes y el día del vencimiento"],
  ["Retraso", "1 día sin préstamos por cada día de retraso. No hay multas en dinero"],
  ["Consulta", "Tesis, archivo y referencia no salen de la sala. El arco suena si cruzan"],
];

export type Prestamo = { id: string; ej: string; libro: string; alumno: string; desde: string; vence: string; renov: number; salida?: string; devuelto?: string };
export type Evento = { id: string; t: string; tipo: "prestamo" | "salida" | "alarma" | "devolucion" | "renovacion"; ej: string; libro: string; alumno?: string; texto: string };
export type Registro = { v: 1; prestamos: Prestamo[]; eventos: Evento[]; suspension: Record<string, string> };

const DIA = 86400000;
export const hoy = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const masDias = (n: number, desde = hoy()) => iso(new Date(desde.getTime() + n * DIA));
export const diasHasta = (f: string) => Math.round((new Date(f + "T00:00:00").getTime() - hoy().getTime()) / DIA);
export const hora = (t: string) => new Date(t).toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit", hour12: false });
const uid = () => Math.random().toString(36).slice(2, 10);

export const ejemplares = LIBROS.flatMap((b) => b.ejemplares.map((e) => ({ e, b })));
export const libroDe = (ej: string) => ejemplares.find((x) => x.e.id === ej)?.b;
const altaDemanda = (b: Libro) => b.ejemplares.some((e) => e.estado === "reservado");

// Semilla: cada ejemplar "prestado" del catálogo de prueba se asigna a alguien. Las fechas
// se calculan desde hoy, para que la demostración se vea igual cualquier día.
export function semilla(): Registro {
  const base = new Date("2026-12-14T00:00:00").getTime();
  const prestamos: Prestamo[] = [];
  let k = 0;
  for (const { e, b } of ejemplares) {
    if (e.estado !== "prestado") continue;
    let resto = Math.round((new Date(e.vence + "T00:00:00").getTime() - base) / DIA);
    // tres préstamos para la alumna de la app (uno vence pronto) y dos vencidos para el mostrador
    const a = k === 1 || k === 6 || k === 11 ? ALUMNA.id : ALUMNOS[1 + (k % (ALUMNOS.length - 1))].id;
    if (k === 1) resto = 2;
    if (k === 4) resto = -3;
    if (k === 9) resto = -1;
    const vence = masDias(resto), desde = masDias(resto - POLITICA.dias);
    const s = new Date(desde + "T00:00:00"); s.setHours(9 + (k % 8), (k * 17) % 60);
    prestamos.push({ id: `p${k}`, ej: e.id, libro: b.id, alumno: a, desde, vence, renov: k % 5 === 0 ? 1 : 0, salida: s.toISOString() });
    k++;
  }
  const eventos: Evento[] = prestamos.slice(-6).reverse().map((p) => ({
    id: uid(), t: p.salida!, tipo: "salida", ej: p.ej, libro: p.libro, alumno: p.alumno,
    texto: `Salió con préstamo de ${alumno(p.alumno)?.nombre}`,
  }));
  return { v: 1, prestamos, eventos, suspension: {} };
}

export const activos = (r: Registro) => r.prestamos.filter((p) => !p.devuelto);
export const activoDe = (r: Registro, ej: string) => r.prestamos.find((p) => p.ej === ej && !p.devuelto);
export const deAlumno = (r: Registro, a: string) => activos(r).filter((p) => p.alumno === a).sort((x, y) => x.vence.localeCompare(y.vence));
export function suspendido(r: Registro, a: string) {
  const s = r.suspension[a];
  const vencidos = deAlumno(r, a).filter((p) => diasHasta(p.vence) < 0).length;
  if (vencidos) return `Tiene ${vencidos} ${vencidos === 1 ? "libro vencido" : "libros vencidos"}`;
  if (s && diasHasta(s) > 0) return `Sin préstamos hasta el ${s.slice(8)}/${s.slice(5, 7)}`;
  return "";
}

// Estado vivo de un ejemplar según el registro
export function vivo(e: Ejemplar, r?: Registro): Ejemplar {
  if (!r || e.estado === "consulta" || e.estado === "reservado") return e;
  const p = activoDe(r, e.id);
  return p ? { ...e, estado: "prestado", vence: p.vence } : { ...e, estado: "disponible", vence: undefined };
}
export const vivos = (b: Libro, r?: Registro) => b.ejemplares.map((e) => vivo(e, r));

const ev = (r: Registro, x: Omit<Evento, "id" | "t">): Registro => ({ ...r, eventos: [{ id: uid(), t: new Date().toISOString(), ...x }, ...r.eventos].slice(0, 60) });

// Autopréstamo: el quiosco lee el QR del carnet y la etiqueta RFID del libro
export function prestar(r: Registro, a: string, ej: string): [Registro, string, boolean] {
  const al = alumno(a), b = libroDe(ej), e = b?.ejemplares.find((x) => x.id === ej);
  if (!al || !b || !e) return [r, "No reconozco ese carnet o esa etiqueta.", false];
  if (e.estado === "consulta") return [r, "Este ejemplar es de consulta en sala. No sale de la biblioteca.", false];
  if (e.estado === "reservado") return [r, "Este ejemplar está apartado para otra persona que lo reservó.", false];
  const ya = activoDe(r, ej);
  if (ya) return [r, ya.alumno === a ? "Ya lo tienes prestado." : "Este ejemplar figura prestado a otra persona. Llévalo al mostrador.", false];
  const sus = suspendido(r, a);
  if (sus) return [r, `${sus}. Devuélvelo para pedir otro.`, false];
  const max = al.tipo === "profesor" ? POLITICA.maximoProfesor : POLITICA.maximo;
  if (deAlumno(r, a).length >= max) return [r, `Ya tienes ${max} libros, el máximo.`, false];
  const dias = al.tipo === "profesor" ? POLITICA.diasProfesor : altaDemanda(b) ? POLITICA.diasAltaDemanda : POLITICA.dias;
  const p: Prestamo = { id: uid(), ej, libro: b.id, alumno: a, desde: masDias(0), vence: masDias(dias), renov: 0 };
  const n = ev({ ...r, prestamos: [...r.prestamos, p] }, { tipo: "prestamo", ej, libro: b.id, alumno: a, texto: `Préstamo a ${al.nombre} por ${dias} días` });
  return [n, `Listo. ${b.titulo} es tuyo hasta el ${p.vence.slice(8)}/${p.vence.slice(5, 7)}. La etiqueta queda desactivada para el arco.`, true];
}

// Arco de salida: pregunta al registro por cada etiqueta que lo cruza
export function arco(r: Registro, ej: string): [Registro, string, boolean] {
  const b = libroDe(ej), e = b?.ejemplares.find((x) => x.id === ej);
  if (!b || !e) return [r, "Etiqueta desconocida.", false];
  const p = activoDe(r, ej);
  if (p) {
    const al = alumno(p.alumno)!;
    const n = ev({ ...r, prestamos: r.prestamos.map((x) => (x.id === p.id ? { ...x, salida: new Date().toISOString() } : x)) },
      { tipo: "salida", ej, libro: b.id, alumno: p.alumno, texto: `Salió con préstamo de ${al.nombre}` });
    return [n, `Paso libre. Queda registrado que ${al.nombre} lo tiene desde las ${hora(new Date().toISOString())}.`, true];
  }
  const motivo = e.estado === "consulta" ? "Ejemplar de consulta en sala" : "Ejemplar sin préstamo registrado";
  return [ev(r, { tipo: "alarma", ej, libro: b.id, texto: motivo }), `${motivo}. El arco se enciende en rojo y el mostrador recibe el título.`, false];
}

// Buzón de devolución
export function devolver(r: Registro, ej: string): [Registro, string, boolean] {
  const p = activoDe(r, ej), b = libroDe(ej);
  if (!p || !b) return [r, "Ese ejemplar no figura prestado.", false];
  const atraso = Math.max(0, -diasHasta(p.vence));
  let n: Registro = { ...r, prestamos: r.prestamos.map((x) => (x.id === p.id ? { ...x, devuelto: new Date().toISOString() } : x)) };
  if (atraso) n = { ...n, suspension: { ...n.suspension, [p.alumno]: masDias(atraso) } };
  const al = alumno(p.alumno)!;
  n = ev(n, { tipo: "devolucion", ej, libro: b.id, alumno: p.alumno, texto: atraso ? `Devuelto con ${atraso} ${atraso === 1 ? "día" : "días"} de retraso` : `Devuelto por ${al.nombre}` });
  return [n, atraso ? `Recibido con ${atraso} ${atraso === 1 ? "día" : "días"} de retraso: ${al.nombre} queda ${atraso} ${atraso === 1 ? "día" : "días"} sin préstamos.` : `Recibido. ${al.nombre} ya no lo tiene a su nombre.`, true];
}

export function puedeRenovar(r: Registro, p: Prestamo) {
  const b = LIBROS.find((x) => x.id === p.libro)!;
  if (p.renov >= POLITICA.renovaciones) return "Ya lo renovaste dos veces";
  if (diasHasta(p.vence) < 0) return "Está vencido: devuélvelo en el buzón";
  if (altaDemanda(b)) return "Alguien lo reservó";
  return "";
}
export function renovar(r: Registro, id: string): [Registro, string, boolean] {
  const p = r.prestamos.find((x) => x.id === id);
  if (!p) return [r, "", false];
  const no = puedeRenovar(r, p);
  if (no) return [r, no, false];
  const vence = masDias(POLITICA.dias, new Date(p.vence + "T00:00:00"));
  const n = ev({ ...r, prestamos: r.prestamos.map((x) => (x.id === id ? { ...x, vence, renov: x.renov + 1 } : x)) },
    { tipo: "renovacion", ej: p.ej, libro: p.libro, alumno: p.alumno, texto: `Renovado hasta el ${vence.slice(8)}/${vence.slice(5, 7)}` });
  return [n, `Renovado hasta el ${vence.slice(8)}/${vence.slice(5, 7)}.`, true];
}

const VACIO: Registro = { v: 1, prestamos: [], eventos: [], suspension: {} };
export function useRegistro() {
  const [r, set, ready] = useLocal<Registro>("um-bib-registro", VACIO);
  const reg = ready && r.prestamos.length === 0 && r.eventos.length === 0 ? semilla() : r;
  return [reg, set, ready] as const;
}
