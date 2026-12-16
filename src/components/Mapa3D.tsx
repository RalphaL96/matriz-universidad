"use client";
// Mapa 3D del edificio para los tótems y la app.
// En reposo el edificio completo flota y gira 360°. Cuando llega una ruta (carnet leído), la cámara se
// detiene en vista isométrica, las plantas que la ruta no necesita salen volando (las de arriba hacia
// arriba, las de abajo hacia abajo), las que quedan se separan y la ruta se dibuja. Al borrarse la
// ruta, las plantas vuelven y el edificio sigue girando.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { LV, ORDEN, NUCLEOS, POZO, COLOR, SALONES, totem, type Ruta, type Tec } from "@/lib/mapa";

const GAP = 30; // separación vertical entre niveles en la vista despiezada (m)
const TINTA = "#0e0e13";
const VUELTA = 40000; // ms por vuelta completa en reposo
const OMEGA = (Math.PI * 2) / VUELTA;
const RAMPA = 1600; // ms para que el giro tome velocidad
const E_REPOSO = 0.6; // elevación de la cámara en reposo (rad)
const E_ISO = Math.atan(1 / Math.SQRT2); // 35,26°: isométrica
const AZ_ISO = Math.PI / 4;
const DUR = 4200; // dibujo de la ruta
const PAUSA = 5000;
const FACNOM = { PIG: "Pigmento", OND: "Onda", LUZ: "Luz", COD: "Código", MAT: "Materia" } as const;

const suave = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// valor animado: va de a a b entre t0 y t0 + d
class Tw {
  a: number; b: number; t0 = 0; d = 0;
  constructor(v: number) { this.a = v; this.b = v; }
  v(t: number) { return this.d <= 0 ? (t >= this.t0 ? this.b : this.a) : lerp(this.a, this.b, suave((t - this.t0) / this.d)); }
  ir(b: number, t: number, delay: number, d: number, ya: boolean) {
    if (ya) { this.a = b; this.b = b; this.d = 0; this.t0 = -Infinity; return; }
    this.a = this.v(t); this.b = b; this.t0 = t + delay; this.d = d;
  }
}

function etiqueta(txt: string, opt: { color?: string; bg?: string; size?: number; font?: string; pad?: number } = {}) {
  const size = opt.size ?? 64, pad = opt.pad ?? 18;
  const c = document.createElement("canvas"), g = c.getContext("2d")!;
  const font = opt.font ?? `800 ${size}px Saira, sans-serif`;
  g.font = font;
  const w = Math.ceil(g.measureText(txt).width) + pad * 2, h = Math.ceil(size * 1.25) + pad;
  c.width = w; c.height = h;
  g.font = font;
  if (opt.bg) { g.fillStyle = opt.bg; g.fillRect(0, 0, w, h); }
  g.fillStyle = opt.color ?? "#fff"; g.textBaseline = "middle"; g.fillText(txt, pad, h / 2 + size * 0.04);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.renderOrder = 10;
  sp.userData.aspect = w / h;
  return sp;
}

type Disposicion = { zm: Record<string, number>; visibles: string[]; activos: Set<string>; enRuta: Set<string>; base: number; tope: number };
// dónde va cada planta: en reposo todo el edificio; con ruta, del nivel más bajo que toca al más alto
function disponer(ruta: Ruta | null, lvT: string): Disposicion {
  const ok = !!ruta?.ok;
  const ia = ok ? ORDEN.indexOf(ruta!.desde.lv) : ORDEN.indexOf(lvT), ib = ok ? ORDEN.indexOf(ruta!.sala!.lv) : ia;
  const base = ok ? Math.min(ia, ib) : 0, tope = ok ? Math.max(ia, ib) : ORDEN.length - 1;
  const visibles = ORDEN.slice(base, tope + 1);
  const activos = new Set(ok ? [ruta!.desde.lv, ruta!.sala!.lv] : [lvT]);
  const enRuta = new Set(ORDEN.slice(Math.min(ia, ib), Math.max(ia, ib) + 1));
  // los niveles de salida y llegada se separan más; los intermedios se apilan cerca
  const zm: Record<string, number> = {};
  visibles.forEach((id, i) => { zm[id] = i === 0 ? 0 : zm[visibles[i - 1]] + (activos.has(id) || activos.has(visibles[i - 1]) ? GAP : GAP * 0.4); });
  return { zm, visibles, activos, enRuta, base, tope };
}

type Mat = { m: THREE.Material & { opacity: number }; k: "losa" | "borde" | "det" | "lab"; op0: number };
type Planta = { id: string; i: number; ext: THREE.Group; det: THREE.Group; c: [number, number]; mats: Mat[]; z: Tw; fly: Tw; act: Tw; opL: Tw; sgn: number; dx: number; dy: number; rot: number; foot: number[][] };
type Api = { ruta: (r: Ruta | null) => void };

export default function Mapa3D({ ruta, totemId, claro = false, escala = 1, fijo = false, congelar, style, onListo }: { ruta: Ruta | null; totemId: string; claro?: boolean; escala?: number; fijo?: boolean; congelar?: number; style?: React.CSSProperties; onListo?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const ultima = useRef<Ruta | null>(ruta);
  useEffect(() => { ultima.current = ruta; });

  useEffect(() => {
    const el = host.current!;
    const W = () => el.clientWidth, H = () => el.clientHeight;
    // sin WebGL (navegador viejo o sin aceleración) el mapa no se dibuja, pero la página sigue en pie
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true }); }
    catch {
      const aviso = document.createElement("p");
      aviso.textContent = "Este navegador no puede dibujar el mapa 3D. Los pasos de la ruta siguen abajo.";
      Object.assign(aviso.style, { color: claro ? "#0e0e13" : "#c9c5be", font: "12px 'Geist Mono', monospace", padding: "20px", margin: "0" });
      el.appendChild(aviso); onListo?.();
      return () => { aviso.remove(); };
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(W(), H());
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const fondo = claro ? "#eeebe5" : TINTA;
    const linea = claro ? "#0e0e13" : "#c9c5be";
    const T = totem(totemId);
    const quieto = fijo || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t00 = performance.now();
    const ahora = () => (congelar != null ? congelar : performance.now() - t00);
    const ya = quieto; // sin animación: todo salta a su estado final

    const grupo = new THREE.Group(); scene.add(grupo);
    const plano = (op: number, color: string) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: op >= 1 });
    const caja = (x0: number, y0: number, x1: number, y1: number, z0: number, h: number, mat: THREE.Material, padre: THREE.Object3D) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.01, x1 - x0), Math.max(0.01, y1 - y0), h), mat);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z0 + h / 2); padre.add(m); return m;
    };
    const bordes = (m: THREE.Mesh, color: string, op: number, padre: THREE.Object3D) => {
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color, transparent: true, opacity: op }));
      e.position.copy(m.position); e.scale.copy(m.scale); padre.add(e); return e;
    };

    // ---- plantas: todas se construyen una vez; la animación decide cuáles se ven
    const ini = disponer(null, T.lv);
    const losaA = new THREE.Color(claro ? "#ffffff" : "#24242c"), losaB = new THREE.Color(claro ? "#e3dfd8" : "#17171d");
    const plantas: Planta[] = ORDEN.map((id, i) => {
      const L = LV.find((l) => l.id === id)!;
      const xs = L.foot.flatMap((f) => [f[0], f[2]]), ys = L.foot.flatMap((f) => [f[1], f[3]]);
      const c: [number, number] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
      const ext = new THREE.Group(), inn = new THREE.Group(), det = new THREE.Group();
      ext.position.set(c[0], c[1], 0); inn.position.set(-c[0], -c[1], 0); ext.add(inn); inn.add(det); grupo.add(ext);
      const mats: Mat[] = [];
      for (const f of L.foot) {
        const m = caja(f[0], f[1], f[2], f[3], -0.6, 0.6, plano(1, "#000"), inn);
        mats.push({ m: m.material as THREE.MeshBasicMaterial, k: "losa", op0: 1 });
        mats.push({ m: bordes(m, linea, 1, inn).material as THREE.LineBasicMaterial, k: "borde", op0: 1 });
      }
      // salas: muros bajos; los talleres en el color de su facultad
      for (const r of L.rooms) {
        if (r.k === "ext" || SALONES.includes(r.c ?? "")) continue;
        const fc = r.f ? COLOR[r.f] : null;
        const fill = r.k === "taller" && fc ? fc : r.k === "oscuro" ? (claro ? "#77737c" : "#0b0b0f") : claro ? "#f6f4f0" : "#2e2e37";
        const op = r.k === "taller" ? 0.33 : 0.9;
        const m = caja(r.r[0] + 0.25, r.r[1] + 0.25, r.r[2] - 0.25, r.r[3] - 0.25, 0, 1.6, plano(op, fill), det);
        mats.push({ m: m.material as THREE.MeshBasicMaterial, k: "det", op0: op });
        mats.push({ m: bordes(m, linea, 0.45, det).material as THREE.LineBasicMaterial, k: "det", op0: 0.45 });
      }
      // nombre del nivel en el borde oeste
      const lab = etiqueta(id + (L.fac ? ` · ${FACNOM[L.fac]}` : ""), { color: claro ? TINTA : "#fff", size: 56 });
      const hL = 7 * escala; lab.scale.set(hL * lab.userData.aspect, hL, 1);
      lab.center.set(1, 0.5); lab.position.set(Math.min(...xs) - 4, Math.min(...ys) + 6, 0.5); inn.add(lab);
      mats.push({ m: lab.material as THREE.SpriteMaterial, k: "lab", op0: 1 });
      // cada planta sale volando hacia un lado distinto
      const ang = i * 2.399;
      return { id, i, ext, det, c, mats, foot: L.foot, z: new Tw(ini.zm[id]), fly: new Tw(0), act: new Tw(id === T.lv ? 1 : 0), opL: new Tw(0.85), sgn: 1, dx: Math.cos(ang), dy: Math.sin(ang), rot: i % 2 ? 1 : -1 };
    });
    const P = (id: string) => plantas[ORDEN.indexOf(id)];

    // "Estás aquí": viaja con su planta
    const pT = P(T.lv), innT = pT.ext.children[0];
    const pinMat = plano(1, claro ? TINTA : "#ffffff"); pinMat.depthTest = false;
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 6, 24), pinMat); pin.renderOrder = 7;
    pin.rotation.x = Math.PI / 2; pin.position.set(T.p[0], T.p[1], 3); innT.add(pin);
    const anillo = new THREE.Mesh(new THREE.RingGeometry(2.2, 3.0, 48), new THREE.MeshBasicMaterial({ color: claro ? TINTA : "#fff", transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    anillo.position.set(T.p[0], T.p[1], 0.15); innT.add(anillo);
    const aqui = etiqueta("ESTÁS AQUÍ", { color: claro ? "#fff" : TINTA, bg: claro ? TINTA : "#fff", size: 44, font: `600 44px "Geist Mono", monospace` });
    const hA = 4.6 * escala; aqui.scale.set(hA * aqui.userData.aspect, hA, 1); aqui.center.set(0.5, 0); aqui.position.set(T.p[0], T.p[1], 8); innT.add(aqui);

    // núcleos y pozo de luz: cajas de altura 1 que se estiran a lo alto de lo visible
    const columna = (r: number[], op: number, color: string, eColor: string, eOp: number) => {
      const g = new THREE.Group(); grupo.add(g);
      const geo = new THREE.BoxGeometry(r[2] - r[0], r[3] - r[1], 1); geo.translate((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 0.5);
      g.add(new THREE.Mesh(geo, plano(op, color)));
      g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: eColor, transparent: true, opacity: eOp })));
      return g;
    };
    const cols = [
      ...(["O", "E"] as const).map((k) => ({ g: columna(NUCLEOS[k].r, 0.35, claro ? "#cfcbc4" : "#3a3a44", linea, 0.4), extra: 4 })),
      { g: columna(POZO, claro ? 0.18 : 0.07, claro ? "#7fb4c8" : "#bfe3ff", claro ? "#7fb4c8" : "#bfe3ff", 0.35), extra: 10 },
    ];
    const zIni = ini.zm[ORDEN[ORDEN.length - 1]];
    const cBot = new Tw(-1), cTop = new Tw(zIni);

    // sombra de la planta baja en el suelo cuando la ruta no baja hasta allí
    const sombra = new THREE.Group(); grupo.add(sombra);
    const sMats: THREE.MeshBasicMaterial[] = [];
    for (const f of LV[1].foot) sMats.push(caja(f[0], f[1], f[2], f[3], -GAP * 0.55, 0.05, plano(0, claro ? "#e3dfd8" : "#141419"), sombra).material as THREE.MeshBasicMaterial);
    const sVis = new Tw(0), sOp = claro ? 0.5 : 0.6;

    // ---- cámara
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -3000, 5000); cam.up.set(0, 0, 1);
    const aux = new THREE.OrthographicCamera(-1, 1, 1, -1, -3000, 5000); aux.up.set(0, 0, 1);
    const mira = new THREE.Vector3(T.mira[0], T.mira[1], 0), Z = new THREE.Vector3(0, 0, 1);
    const desde = (az: number, e: number) => mira.clone().applyAxisAngle(Z, az).normalize().multiplyScalar(Math.cos(e)).add(new THREE.Vector3(0, 0, Math.sin(e)));
    const esquinasDe = (zm: Record<string, number>, ids: string[]) => {
      const out: THREE.Vector3[] = [];
      for (const id of ids) for (const f of P(id).foot) for (const x of [f[0], f[2]]) for (const y of [f[1], f[3]]) for (const z of [zm[id] - 0.6, zm[id] + 4.2]) out.push(new THREE.Vector3(x, y, z));
      return out;
    };
    // encuadre: centro (en el mundo) y alto visible para unas esquinas vistas desde (az, e)
    const encuadre = (esq: THREE.Vector3[], ctr: THREE.Vector3, az: number, e: number, pad: number) => {
      aux.position.copy(ctr).add(desde(az, e).multiplyScalar(800)); aux.lookAt(ctr); aux.updateMatrixWorld();
      const inv = aux.matrixWorldInverse; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const c of esq) { const v = c.clone().applyMatrix4(inv); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      const zc = ctr.clone().applyMatrix4(inv).z;
      const a = W() / H(); const h = Math.max(y1 - y0, (x1 - x0) / a) * pad;
      return { ctr: new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, zc).applyMatrix4(aux.matrixWorld), h };
    };
    // reposo: un encuadre fijo que sirve para toda la vuelta (no respira al girar)
    const esqR = esquinasDe(ini.zm, ORDEN);
    const ctrR = new THREE.Box3().setFromPoints(esqR).getCenter(new THREE.Vector3());
    const altoReposo = () => {
      let h = 0;
      for (let k = 0; k < 24; k++) h = Math.max(h, encuadre(esqR, ctrR, (k / 24) * Math.PI * 2, E_REPOSO, 1.12).h);
      return h;
    };
    let hR = altoReposo();

    // ---- estado de la animación
    let esqD = esqR, ctrD = ctrR;
    const kCam = new Tw(0);
    let giro = { ref: 0.9, t0: 0, gira: !quieto }; // en reposo: az = ref + ω·rampa(t − t0)
    let azTw: Tw | null = null;
    const rampaInt = (s: number) => (s <= 0 ? 0 : s < RAMPA ? (s * s) / (2 * RAMPA) : s - RAMPA / 2);
    const azDe = (t: number) => (azTw ? azTw.v(t) : giro.ref + (giro.gira ? OMEGA * rampaInt(t - giro.t0) : 0));

    type Trazo = { g: THREE.Group; mats: (THREE.Material & { opacity: number })[]; tubo: THREE.Mesh; cabeza: THREE.Mesh; curva: THREE.CurvePath<THREE.Vector3>; dest: THREE.Group; vis: Tw; tDib: number; lv: string };
    let trazo: Trazo | null = null;
    const saliendo: Trazo[] = [];
    let listo = false, tListo = 300;

    const armarTrazo = (r: Ruta, zm: Record<string, number>, t: number, delay: number): Trazo => {
      const zOf = (lv: string) => zm[lv];
      const destFac = (r.sala?.f ?? null) as Tec | null;
      const colRuta = destFac ? COLOR[destFac] : claro ? TINTA : "#ffffff";
      const g = new THREE.Group(); grupo.add(g);
      const mats: (THREE.Material & { opacity: number })[] = [];
      const pts: THREE.Vector3[] = [];
      const add = (x: number, y: number, z: number) => { const v = new THREE.Vector3(x, y, z); if (!pts.length || pts[pts.length - 1].distanceTo(v) > 0.05) pts.push(v); };
      for (const s of r.tramos) {
        if ("lv" in s) s.pts.forEach((p) => add(p[0], p[1], zOf(s.lv) + 0.9));
        else if (s.vertical === "ascensor") {
          const c = s.p0; const k = c[0] < 137 ? "O" : "E"; const rr = NUCLEOS[k].r; const cx = (rr[0] + rr[2]) / 2, cy = rr[1] + 2.4;
          add(c[0], c[1], zOf(s.de) + 0.9); add(cx, cy, zOf(s.de) + 0.9); add(cx, cy, zOf(s.a) + 0.9); add(c[0], c[1], zOf(s.a) + 0.9);
        } else { add(s.p0[0], s.p0[1], zOf(s.de) + 0.9); add(s.p1[0], s.p1[1], zOf(s.a) + 0.9); }
      }
      const curva = new THREE.CurvePath<THREE.Vector3>();
      for (let i = 1; i < pts.length; i++) curva.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
      const segs = Math.max(60, Math.round(curva.getLength() * 1.5));
      const tm = new THREE.MeshBasicMaterial({ color: colRuta, depthTest: false, transparent: true });
      const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva as unknown as THREE.Curve<THREE.Vector3>, segs, 0.85 * escala, 8, false), tm);
      tubo.renderOrder = 5; g.add(tubo); mats.push(tm);
      const hm = new THREE.MeshBasicMaterial({ color: "#ffffff", depthTest: false, transparent: true });
      const cabeza = new THREE.Mesh(new THREE.SphereGeometry(1.9 * escala, 24, 16), hm); cabeza.renderOrder = 6; g.add(cabeza); mats.push(hm);
      // la sala de destino se levanta en el color de su facultad, con su código encima
      const S = r.sala!; const zs = zOf(S.lv);
      const dest = new THREE.Group(); dest.position.set(0, 0, zs); g.add(dest);
      const dm = caja(S.r[0] + 0.25, S.r[1] + 0.25, S.r[2] - 0.25, S.r[3] - 0.25, 0, 4.2, plano(1, destFac ? COLOR[destFac] : colRuta), dest);
      mats.push(dm.material as THREE.MeshBasicMaterial, bordes(dm, "#ffffff", 1, dest).material as THREE.LineBasicMaterial);
      const dl = etiqueta(`${S.c} · ${S.lv}`, { color: destFac === "LUZ" ? TINTA : "#fff", bg: destFac ? COLOR[destFac] : TINTA, size: 60, font: `600 60px "Geist Mono", monospace` });
      const hD = 6 * escala; dl.scale.set(hD * dl.userData.aspect, hD, 1); dl.center.set(0.5, 0);
      dl.position.set((S.r[0] + S.r[2]) / 2, (S.r[1] + S.r[3]) / 2, zs + 9); g.add(dl); mats.push(dl.material as THREE.SpriteMaterial);
      const vis = new Tw(0); vis.ir(1, t, delay, 450, ya);
      return { g, mats, tubo, cabeza, curva, dest, vis, tDib: ya ? -Infinity : t + delay + 250, lv: S.lv };
    };

    // ---- cambio de estado: reposo ⇄ ruta (o una ruta por otra)
    const aplicar = (r: Ruta | null, t: number) => {
      const conRuta = !!r?.ok;
      const nueva = disponer(conRuta ? r : null, T.lv);
      const vis = new Set(nueva.visibles);
      // las que se van: primero las más lejanas a lo que queda
      const salen = plantas.filter((p) => !vis.has(p.id)), quedan = plantas.filter((p) => vis.has(p.id));
      const lejos = (p: Planta) => (p.i > nueva.tope ? p.i - nueva.tope : nueva.base - p.i);
      salen.sort((a, b) => lejos(b) - lejos(a));
      const baseFly = conRuta ? 350 : 150;
      salen.forEach((p, k) => {
        p.sgn = p.i > nueva.tope ? 1 : -1;
        p.fly.ir(1, t, baseFly + k * 110, 1300, ya);
        p.act.ir(0, t, 0, 500, ya);
      });
      // las que vuelven o se quedan: bajan/suben a su sitio
      quedan.forEach((p, k) => {
        const volver = p.fly.v(t) > 0.01 || p.fly.b > 0;
        if (volver) {
          // vuelve desde donde se fue, ya en su nueva altura
          p.z.ir(nueva.zm[p.id], t, 0, 0, true);
          p.fly.ir(0, t, 200 + (quedan.length - k) * 70, 1200, ya);
        } else p.z.ir(nueva.zm[p.id], t, conRuta ? 900 : 300, 1000, ya);
        const act = nueva.activos.has(p.id);
        p.act.ir(act ? 1 : 0, t, act ? (conRuta ? 1300 : 900) : 0, 700, ya);
        p.opL.ir(act ? 1 : nueva.enRuta.has(p.id) && conRuta ? 0.55 : 0.85, t, conRuta ? 1000 : 300, 800, ya);
      });
      const zTop = nueva.zm[nueva.visibles[nueva.visibles.length - 1]];
      const tieneSombra = conRuta && nueva.base > 1;
      cTop.ir(zTop, t, conRuta ? 700 : 200, 1100, ya);
      cBot.ir(tieneSombra ? -GAP * 0.55 : -1, t, conRuta ? 700 : 200, 1100, ya);
      sVis.ir(tieneSombra ? 1 : 0, t, conRuta ? 1400 : 0, 700, ya);
      // la ruta anterior se apaga
      if (trazo) { trazo.vis.ir(0, t, 0, 300, ya); saliendo.push(trazo); trazo = null; }
      // cámara
      const az = azDe(t);
      if (conRuta) {
        if (!azTw) {
          // termina el giro hacia adelante hasta la isométrica más cercana
          let d = (((AZ_ISO - az) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
          if (d > 4.4) d -= Math.PI * 2; // si la isométrica quedó apenas atrás, retrocede un poco
          azTw = new Tw(az); azTw.ir(az + d, t, 0, 1500, ya);
        }
        kCam.ir(1, t, 0, 1500, ya);
        trazo = armarTrazo(r!, nueva.zm, t, conRuta ? 2000 : 0);
        tListo = ya ? 0 : t + 2250 + DUR;
      } else {
        giro = { ref: az, t0: t + 500, gira: !quieto }; azTw = null;
        kCam.ir(0, t, 200, 1600, ya);
        tListo = ya ? 0 : t + 1800;
      }
      esqD = esquinasDe(nueva.zm, nueva.visibles);
      const bb = new THREE.Box3().setFromPoints(esqD); ctrD = bb.getCenter(new THREE.Vector3());
      listo = false; delete el.dataset.listo;
    };

    // ---- cuadro a cuadro
    let raf = 0;
    const tick = () => {
      const t = ahora();
      for (const p of plantas) {
        const f = p.fly.v(t), a = p.act.v(t), o = p.opL.v(t), vis = 1 - f;
        p.ext.visible = vis > 0.01;
        if (!p.ext.visible) continue;
        const z = p.z.v(t);
        p.ext.position.set(p.c[0] + p.dx * f * 60, p.c[1] + p.dy * f * 60, z + p.sgn * f * f * GAP * 7);
        p.ext.rotation.set(p.rot * f * 0.18, 0, p.rot * f * 0.5);
        p.det.visible = a * vis > 0.01;
        const opLosa = lerp(o, 1, a);
        // en la planta de destino el nombre del nivel va en el rótulo de la sala
        const opLab = trazo && trazo.lv === p.id ? 1 - trazo.vis.v(t) : 1;
        for (const m of p.mats) {
          if (m.k === "losa") { m.m.opacity = vis * opLosa; (m.m as THREE.MeshBasicMaterial).color.copy(losaB).lerp(losaA, a); m.m.depthWrite = vis * opLosa > 0.99; }
          else if (m.k === "borde") m.m.opacity = vis * lerp(0.28, 0.9, a);
          else m.m.opacity = vis * a * m.op0 * (m.k === "lab" ? opLab : 1);
        }
      }
      const zb = cBot.v(t), zt = cTop.v(t);
      for (const c of cols) { c.g.position.z = zb; c.g.scale.z = Math.max(0.01, zt + c.extra - zb); }
      const sv = sVis.v(t); sombra.visible = sv > 0.01; sMats.forEach((m) => (m.opacity = sv * sOp));
      // estás aquí: late
      const ph = (t / 1400) % 1;
      anillo.scale.setScalar(1 + ph * 0.8); (anillo.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - ph) * (1 - pT.fly.v(t));
      // rutas
      for (let i = saliendo.length - 1; i >= 0; i--) {
        const s = saliendo[i], v = s.vis.v(t);
        s.mats.forEach((m) => (m.opacity = v));
        if (v <= 0.001 && t > s.vis.t0 + s.vis.d) { grupo.remove(s.g); saliendo.splice(i, 1); }
      }
      if (trazo) {
        const v = trazo.vis.v(t);
        trazo.g.visible = v > 0.001;
        trazo.mats.forEach((m) => (m.opacity = v));
        trazo.dest.scale.z = Math.max(0.01, v);
        const total = trazo.tubo.geometry.index!.count;
        const s = t - trazo.tDib;
        const u = quieto || !isFinite(s) ? 1 : s < 0 ? 0 : Math.min(1, (s % (DUR + PAUSA)) / DUR);
        trazo.tubo.geometry.setDrawRange(0, Math.max(u > 0 ? 6 : 0, Math.floor((total * u) / 6) * 6));
        trazo.cabeza.visible = u > 0;
        trazo.cabeza.position.copy(trazo.curva.getPointAt(Math.min(0.999, Math.max(0.001, u))));
      }
      // cámara: mezcla del encuadre de reposo (gira y flota) con el de la ruta (isométrica)
      const k = kCam.v(t), az = azDe(t), e = lerp(E_REPOSO, E_ISO, k);
      const fR = { ctr: ctrR, h: hR };
      const fD = k > 0.001 ? encuadre(esqD, ctrD, az, e, 1.16) : fR;
      const ctr = fR.ctr.clone().lerp(fD.ctr, k), h = lerp(fR.h, fD.h, k);
      const flota = quieto ? 0 : (1 - k) * Math.sin(t / 1300) * 2.2;
      grupo.position.z = flota;
      cam.position.copy(ctr).add(desde(az, e).multiplyScalar(800)); cam.lookAt(ctr); cam.updateMatrixWorld();
      const a = W() / H();
      cam.left = (-h * a) / 2; cam.right = (h * a) / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.updateProjectionMatrix();
      renderer.setClearColor(fondo, claro ? 0 : 1);
      renderer.render(scene, cam);
      if (!listo && t >= tListo) { listo = true; el.dataset.listo = "1"; onListo?.(); }
      if (congelar == null) raf = requestAnimationFrame(tick);
    };

    api.current = { ruta: (r) => { aplicar(r, ahora()); if (congelar != null) tick(); } };
    // si ya hay ruta al montar: se ve primero el edificio girando y enseguida se arma la ruta
    const r0 = ultima.current;
    if (r0?.ok) aplicar(r0, congelar != null ? 0 : ya ? 0 : 450);
    else tListo = ya || congelar != null ? 0 : 300;
    tick();
    const ro = new ResizeObserver(() => { renderer.setSize(W(), H()); hR = altoReposo(); if (congelar != null) tick(); }); ro.observe(el);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); el.removeChild(renderer.domElement); api.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totemId, claro, fijo, escala, congelar]);

  // las rutas siguientes llegan a la escena ya armada y se animan desde el estado actual
  const primera = useRef(true);
  useEffect(() => {
    if (primera.current) { primera.current = false; return; }
    api.current?.ruta(ruta);
  }, [ruta]);

  return <div ref={host} style={{ width: "100%", height: "100%", ...style }} role="img" aria-label={ruta?.ok ? `Mapa 3D: ruta desde ${ruta.desde.lv} hasta ${ruta.sala?.c}` : "Mapa 3D del edificio girando"} />;
}
