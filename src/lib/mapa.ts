// Tótems de ruta: datos del edificio (de zones.py, en metros), ubicación de los tótems y cálculo de la ruta
// desde un tótem hasta cualquier sala, por el piso, el ascensor o la escalera abierta.
import NIVELES from "./niveles.json";

export type Tec = "PIG" | "MAT" | "LUZ" | "OND" | "COD";
export type Sala = { c: string | null; n: string; k: string; f: Tec | null; r: [number, number, number, number]; d?: [string, number] | null };
export type Nivel = { id: string; t: string; z: number; fac: Tec | null; foot: number[][]; rooms: Sala[] };
export const LV = NIVELES as unknown as Nivel[];
export const ORDEN = LV.map((l) => l.id); // S1, PB, N1 … N8
export const COLOR: Record<Tec, string> = { PIG: "#F644B9", MAT: "#F45340", LUZ: "#FCDE3D", OND: "#4490FE", COD: "#49DE78" };
export const FACN: Record<Tec, string> = { PIG: "Pigmento", MAT: "Materia", LUZ: "Luz", OND: "Onda", COD: "Código" };
const M = 14.4;
type P = [number, number];

// S1 no tiene huella de bloque: losa del sótano + estacionamiento
LV[0].foot = [[3.5 * M, 2 * M, 12 * M, 7.5 * M], [12 * M, 0, 17.5 * M, 6.5 * M]];
// PB: además del edificio y del pabellón de Materia, el paso entre los dos, el frente y el fondo del pabellón, y la feria con su paso público
LV[1].foot.push([184.32, 28.8, 187.2, 97], [184.32, 93.6, 252, 97], [184.32, 28.8, 252, 36], [5, 57.6, 57.6, 115.2]);

export const NUCLEOS = {
  O: { n: "oeste", r: [115.2, 63.36, 126.72, 77.76], puerta: [127.32, 70.56] as P, sirve: ["S1", "PB", "N1", "N2", "N3", "N4"] },
  E: { n: "este", r: [146.88, 66.24, 158.4, 80.64], puerta: [146.28, 73.44] as P, sirve: ["S1", "PB", "N5", "N6", "N7", "N8"] },
};
export const POZO = [129.6, 64.8, 144, 79.2];

// Escaleras abiertas alrededor del pozo (um_ifc.py): nivel de salida, de llegada, franja en y, pie y remate en x
type Tramo = { a: string; b: string; y0: number; y1: number; pie: number; top: number; n: string };
const fsx = (d: number) => (d === 1 ? [133.2, 144] : [140.4, 129.6]);
export const TRAMOS: Tramo[] = [
  { a: "PB", b: "N1", y0: 53.28, y1: 59.04, pie: 158.4, top: 129.6, n: "escalera del Ágora" },
  { a: "N1", b: "N2", y0: 79.2, y1: 84.96, pie: fsx(-1)[0], top: fsx(-1)[1], n: "escalera rosa de Pigmento" },
  { a: "N2", b: "N3", y0: 59.04, y1: 64.8, pie: 129.6, top: 144, n: "escalera de Pigmento a Onda" },
  { a: "N3", b: "N4", y0: 53.28, y1: 59.04, pie: fsx(1)[0], top: fsx(1)[1], n: "escalera azul de Onda" },
  { a: "N4", b: "N5", y0: 79.2, y1: 84.96, pie: 144, top: 129.6, n: "escalera de Onda a Luz" },
  { a: "N5", b: "N6", y0: 84.96, y1: 90.72, pie: fsx(-1)[0], top: fsx(-1)[1], n: "escalera amarilla de Luz" },
  { a: "N6", b: "N7", y0: 59.04, y1: 64.8, pie: 129.6, top: 144, n: "escalera de Luz a Código" },
  { a: "N7", b: "N8", y0: 79.2, y1: 84.96, pie: fsx(-1)[0], top: fsx(-1)[1], n: "escalera verde de Código" },
];

// Tótems: uno junto a cada puerta de núcleo, en el extremo del pasillo que mira a la escalera abierta del nivel
// (el punto medio entre la salida del ascensor y la escalera). Pantalla hacia el pozo de luz.
const LADO: Record<string, "N" | "S"> = { S1: "S", PB: "S", N1: "N", N2: "S", N3: "S", N4: "N", N5: "N", N6: "S", N7: "N", N8: "N" };
export type Totem = { id: string; lv: string; nucleo: "O" | "E"; p: P; mira: P };
export const TOTEMS: Totem[] = ORDEN.flatMap((lv) => [
  { id: `${lv}-O`, lv, nucleo: "O" as const, p: [127.15, LADO[lv] === "N" ? 76.6 : 64.4] as P, mira: [1, 0] as P },
  { id: `${lv}-E`, lv, nucleo: "E" as const, p: [146.45, LADO[lv] === "N" ? 79.5 : 67.3] as P, mira: [-1, 0] as P },
]);
export const totem = (id: string) => TOTEMS.find((t) => t.id === id) ?? TOTEMS.find((t) => t.id === "PB-O")!;

export const nivel = (id: string) => LV.find((l) => l.id === id)!;
export type SalaN = Sala & { lv: string; nombre: string };
export const SALAS: SalaN[] = LV.flatMap((l) => l.rooms.filter((r) => r.c).map((r) => ({ ...r, lv: l.id, nombre: r.n === "Aulas" ? `Aula ${r.c!.split("-")[1]}` : r.n })));
export const sala = (code: string) => SALAS.find((s) => s.c === code);

// salones abiertos que se cruzan a pie (los núcleos desembocan en ellos)
export const SALONES = ["S1-01", "S1-09", "S1-10", "S1-11", "S1-12", "S1-13", "S1-14", "PB-03", "PB-12"];

// ---------- caminar en un nivel: A* sobre una rejilla de 0,6 m ----------
const G = 0.6;
function rejilla(lv: string, pads: P[]) {
  const L = nivel(lv);
  const xs = L.foot.flatMap((f) => [f[0], f[2]]), ys = L.foot.flatMap((f) => [f[1], f[3]]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), nx = Math.ceil((Math.max(...xs) - x0) / G), ny = Math.ceil((Math.max(...ys) - y0) / G);
  const ok = new Uint8Array(nx * ny);
  const inR = (x: number, y: number, r: number[], m = 0) => x > r[0] - m && x < r[2] + m && y > r[1] - m && y < r[3] + m;
  const tramos = TRAMOS.filter((t) => t.a === lv || t.b === lv);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = x0 + (i + 0.5) * G, y = y0 + (j + 0.5) * G;
    let v = L.foot.some((f) => inR(x, y, f));
    if (v && L.rooms.some((r) => r.k !== "ext" && !SALONES.includes(r.c ?? "") && inR(x, y, r.r, -0.15))) v = false;
    if (v && (inR(x, y, POZO, 0.2) || inR(x, y, NUCLEOS.O.r, 0.1) || inR(x, y, NUCLEOS.E.r, 0.1))) v = false;
    if (v && tramos.some((t) => y > t.y0 - 0.1 && y < t.y1 + 0.1 && x > Math.min(t.pie, t.top) - 0.1 && x < Math.max(t.pie, t.top) + 0.1)) v = false;
    if (pads.some((p) => Math.hypot(p[0] - x, p[1] - y) < 0.9)) v = true;
    ok[j * nx + i] = v ? 1 : 0;
  }
  return { x0, y0, nx, ny, ok };
}

function astar(lv: string, a: P, meta: (x: number, y: number) => boolean, pads: P[], goalP?: P): P[] | null {
  const R = rejilla(lv, [a, ...pads]);
  const { x0, y0, nx, ny, ok } = R;
  const ci = (p: P) => Math.min(nx - 1, Math.max(0, Math.floor((p[0] - x0) / G))) + Math.min(ny - 1, Math.max(0, Math.floor((p[1] - y0) / G))) * nx;
  const cx = (k: number): P => [x0 + ((k % nx) + 0.5) * G, y0 + (Math.floor(k / nx) + 0.5) * G];
  const h = (k: number) => (goalP ? Math.hypot(cx(k)[0] - goalP[0], cx(k)[1] - goalP[1]) : 0);
  const s = ci(a), g = new Float32Array(nx * ny).fill(Infinity), from = new Int32Array(nx * ny).fill(-1);
  g[s] = 0;
  // cola de prioridad simple (montículo binario)
  const heap: [number, number][] = [[h(s), s]];
  const push = (it: [number, number]) => { heap.push(it); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop()!; if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const D8: [number, number, number][] = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let fin = -1;
  while (heap.length) {
    const [, k] = pop();
    const [x, y] = cx(k);
    if (meta(x, y)) { fin = k; break; }
    const i = k % nx, j = Math.floor(k / nx);
    for (const [di, dj, c] of D8) {
      const ii = i + di, jj = j + dj;
      if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue;
      const kk = jj * nx + ii;
      if (!ok[kk]) continue;
      if (di && dj && (!ok[j * nx + ii] || !ok[jj * nx + i])) continue;
      const ng = g[k] + c * G + 0.001;
      if (ng < g[kk]) { g[kk] = ng; from[kk] = k; push([ng + h(kk), kk]); }
    }
  }
  if (fin < 0) return null;
  const pts: P[] = [];
  for (let k = fin; k >= 0; k = from[k]) pts.push(cx(k));
  pts.reverse();
  pts[0] = a;
  return simplificar(pts, ok, R);
}

// tira de cuerda: une puntos mientras la línea recta entre ellos no pise una celda bloqueada
function simplificar(pts: P[], ok: Uint8Array, R: { x0: number; y0: number; nx: number; ny: number }) {
  const libre = (a: P, b: P) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (G / 3));
    for (let s = 0; s <= n; s++) {
      const x = a[0] + ((b[0] - a[0]) * s) / n, y = a[1] + ((b[1] - a[1]) * s) / n;
      const i = Math.floor((x - R.x0) / G), j = Math.floor((y - R.y0) / G);
      if (i < 0 || j < 0 || i >= R.nx || j >= R.ny || !ok[j * R.nx + i]) return false;
    }
    return true;
  };
  const out: P[] = [pts[0]];
  let i = 0;
  while (i < pts.length - 1) {
    let j = pts.length - 1;
    while (j > i + 1 && !libre(pts[i], pts[j])) j--;
    out.push(pts[j]); i = j;
  }
  return out;
}

const largo = (pts: P[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

function caminarA(lv: string, a: P, b: P) {
  return astar(lv, a, (x, y) => Math.hypot(x - b[0], y - b[1]) < G, [b], b)?.concat([b]) ?? null;
}
function caminarASala(lv: string, a: P, s: Sala) {
  const [x0, y0, x1, y1] = s.r;
  // con puerta conocida, a la puerta; si no, a la primera celda libre pegada a la sala
  let pts: P[] | null;
  if (s.d) {
    const [lado, m] = s.d; const v = m * M;
    const door: P = lado === "N" ? [v, y1 + 0.7] : lado === "S" ? [v, y0 - 0.7] : lado === "E" ? [x1 + 0.7, v] : [x0 - 0.7, v];
    pts = caminarA(lv, a, door);
  } else {
    pts = astar(lv, a, (x, y) => x > x0 - 0.9 && x < x1 + 0.9 && y > y0 - 0.9 && y < y1 + 0.9, []);
  }
  if (!pts) return null;
  const e = pts[pts.length - 1];
  const umbral: P = [Math.min(x1 - 0.6, Math.max(x0 + 0.6, e[0])), Math.min(y1 - 0.6, Math.max(y0 + 0.6, e[1]))];
  const lim: P = [Math.min(x1, Math.max(x0, e[0])), Math.min(y1, Math.max(y0, e[1]))];
  return { pts: [...pts, lim, umbral] as P[], puerta: lim };
}

// ---------- ruta completa ----------
export type Tramo3 = { lv: string; pts: P[] } | { vertical: "ascensor" | "escalera"; de: string; a: string; p0: P; p1: P };
export type Paso = { ic: string; t: string; d: string };
export type Ruta = { ok: boolean; desde: Totem; sala?: SalaN; tramos: Tramo3[]; pasos: Paso[]; metros: number; min: number; niveles: string[]; tope: string; puerta?: P; via?: string };

const WALK = 1.2; // m/s
export function ruta(totemId: string, code: string, accesible = false): Ruta {
  const T = totem(totemId), S = sala(code);
  const base = { desde: T, tramos: [], pasos: [], metros: 0, min: 0, niveles: [T.lv], tope: T.lv };
  if (!S) return { ...base, ok: false };
  const ia = ORDEN.indexOf(T.lv), ib = ORDEN.indexOf(S.lv);
  const niveles = ORDEN.slice(0, Math.max(ia, ib) + 1);
  const tope = ORDEN[Math.max(ia, ib)];
  const pasos: Paso[] = [];
  const tramos: Tramo3[] = [];
  let metros = 0, seg = 0;
  const fac = S.f ? FACN[S.f] : null;
  const puertaTxt = S.k === "taller" && S.f ? `puerta de color ${fac}` : S.k === "aula" ? "puerta con el código en la jamba" : "puerta señalizada";
  if (ia === ib) {
    const w = caminarASala(T.lv, T.p, S);
    if (!w) return { ...base, ok: false, sala: S };
    tramos.push({ lv: T.lv, pts: w.pts }); metros = largo(w.pts); seg = metros / WALK;
    pasos.push({ ic: "OR-01", t: `Estás en ${T.lv}`, d: `Tu clase está en este mismo nivel` });
    pasos.push({ ic: "OR-02", t: `Camina ${Math.round(metros)} m`, d: `Hasta ${S.c}, ${puertaTxt}` });
    return { ok: true, desde: T, sala: S, tramos, pasos, metros, min: Math.max(1, Math.round(seg / 60)), niveles, tope, puerta: w.puerta, via: "a pie" };
  }
  // ¿escalera abierta? solo un nivel de diferencia y sin ruta accesible
  const tr = !accesible && Math.abs(ia - ib) === 1 ? TRAMOS.find((t) => (t.a === T.lv && t.b === S.lv) || (t.b === T.lv && t.a === S.lv)) : undefined;
  if (tr) {
    const sube = tr.a === T.lv, dir = Math.sign(tr.top - tr.pie);
    const yc = (tr.y0 + tr.y1) / 2;
    const pie: P = [tr.pie - dir * 0.9, yc], top: P = [tr.top + dir * 0.9, yc];
    const [p0, p1] = sube ? [pie, top] : [top, pie];
    const w0 = caminarA(T.lv, T.p, p0), w1 = caminarASala(S.lv, p1, S);
    if (w0 && w1) {
      tramos.push({ lv: T.lv, pts: w0 }, { vertical: "escalera", de: T.lv, a: S.lv, p0, p1 }, { lv: S.lv, pts: w1.pts });
      metros = largo(w0) + largo(w1.pts) + Math.abs(tr.top - tr.pie); seg = metros / WALK + 20;
      pasos.push({ ic: "OR-02", t: `Camina ${Math.round(largo(w0))} m`, d: `Hasta la ${tr.n}` });
      pasos.push({ ic: sube ? "OR-01" : "OR-03", t: `${sube ? "Sube" : "Baja"} un nivel a ${S.lv}`, d: `Por la ${tr.n}` });
      pasos.push({ ic: "OR-02", t: `Camina ${Math.round(largo(w1.pts))} m`, d: `Hasta ${S.c}, ${puertaTxt}` });
      return { ok: true, desde: T, sala: S, tramos, pasos, metros, min: Math.max(1, Math.round(seg / 60)), niveles, tope, puerta: w1.puerta, via: "escalera" };
    }
  }
  // ascensor: el núcleo que dé la ruta más corta; si sus ascensores zonificados no paran en los dos niveles, el ascensor 3 (para en todos)
  let mejor: { k: "O" | "E"; w0: P[]; w1: { pts: P[]; puerta: P }; t: number; zon: boolean } | null = null;
  for (const k of ["O", "E"] as const) {
    const N = NUCLEOS[k];
    const w0 = caminarA(T.lv, T.p, N.puerta), w1 = caminarASala(S.lv, N.puerta, S);
    if (!w0 || !w1) continue;
    const zon = !accesible && N.sirve.includes(T.lv) && N.sirve.includes(S.lv);
    const t = (largo(w0) + largo(w1.pts)) / WALK + (zon ? 35 : 60) + Math.abs(ia - ib) * 3;
    if (!mejor || t < mejor.t) mejor = { k, w0, w1, t, zon };
  }
  if (!mejor) return { ...base, ok: false, sala: S };
  const N = NUCLEOS[mejor.k];
  tramos.push({ lv: T.lv, pts: mejor.w0 }, { vertical: "ascensor", de: T.lv, a: S.lv, p0: N.puerta, p1: N.puerta }, { lv: S.lv, pts: mejor.w1.pts });
  metros = largo(mejor.w0) + largo(mejor.w1.pts); seg = mejor.t;
  const cuales = mejor.zon ? "ascensores 1 y 2" : "ascensor 3, para en todos los niveles";
  pasos.push({ ic: "OR-02", t: largo(mejor.w0) < 8 ? `El núcleo ${N.n} está a tu lado` : `Camina ${Math.round(largo(mejor.w0))} m`, d: `Hasta los ascensores del núcleo ${N.n}` });
  pasos.push({ ic: ib > ia ? "OR-01" : "OR-03", t: `${ib > ia ? "Sube" : "Baja"} a ${S.lv}`, d: `Toma los ${cuales}`.replace("los ascensor 3", "el ascensor 3") });
  pasos.push({ ic: "OR-02", t: `Camina ${Math.round(largo(mejor.w1.pts))} m`, d: `Hasta ${S.c}, ${puertaTxt}` });
  return { ok: true, desde: T, sala: S, tramos, pasos, metros, min: Math.max(1, Math.round(seg / 60)), niveles, tope, puerta: mejor.w1.puerta, via: "ascensor" };
}

// ---------- horario de demostración: la próxima clase de cada alumno ----------
// Los nombres son los alumnos de los casos de la auditoría de recorridos.
export type Alumno = { id: string; nombre: string; carrera: string; tec: Tec; clase: string; hora: string; sala: string; prof: string; accesible?: boolean };
export const ALUMNOS: Alumno[] = [
  { id: "UM-21-0417", nombre: "Mariana Colmenares", carrera: "Gráfica y Estampa", tec: "PIG", clase: "Serigrafía II", hora: "10:30", sala: "PIG-101", prof: "C. Ledezma" },
  { id: "UM-22-0133", nombre: "Diego Rangel", carrera: "Producción Musical", tec: "OND", clase: "Mezcla y masterización", hora: "10:30", sala: "OND-301", prof: "A. Pérez" },
  { id: "UM-23-0871", nombre: "Andrea Salas", carrera: "Fotografía", tec: "LUZ", clase: "Iluminación de estudio", hora: "11:00", sala: "LUZ-501", prof: "M. Briceño" },
  { id: "UM-20-0302", nombre: "Luis Ferrer", carrera: "Diseño de Interacción", tec: "COD", clase: "Prototipos físicos", hora: "11:00", sala: "COD-809", prof: "R. Mora", accesible: true },
  { id: "UM-24-0558", nombre: "Camila Ortega", carrera: "Diseño Gráfico", tec: "PIG", clase: "Tipografía I", hora: "10:30", sala: "PIG-204", prof: "J. L. Martínez" },
  { id: "UM-22-0940", nombre: "Samuel Díaz", carrera: "Animación", tec: "LUZ", clase: "Seminario de tesis", hora: "12:00", sala: "PB-01", prof: "Biblioteca" },
];
export const alumno = (id: string) => ALUMNOS.find((a) => a.id === id);
