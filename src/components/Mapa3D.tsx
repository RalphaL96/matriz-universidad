"use client";
// Mapa 3D del edificio para los tótems y la app. Los niveles se separan (vista despiezada) y,
// cuando hay una ruta, se quitan todos los pisos por encima del más alto que la ruta necesita.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { LV, ORDEN, NUCLEOS, POZO, COLOR, SALONES, totem, type Ruta, type Tec } from "@/lib/mapa";

const GAP = 30; // separación vertical entre niveles en la vista despiezada (m)
const TINTA = "#0e0e13";
let BASE = 0;
let ZM: Record<string, number> = {};
const zOf = (lv: string) => ZM[lv] ?? (ORDEN.indexOf(lv) - BASE) * GAP;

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

export default function Mapa3D({ ruta, totemId, claro = false, escala = 1, fijo = false, style, onListo }: { ruta: Ruta | null; totemId: string; claro?: boolean; escala?: number; fijo?: boolean; style?: React.CSSProperties; onListo?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!;
    const W = () => el.clientWidth, H = () => el.clientHeight;
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(W(), H());
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const fondo = claro ? "#eeebe5" : TINTA;
    const linea = claro ? "#0e0e13" : "#c9c5be";
    const T = totem(ruta?.desde.id ?? totemId);

    // niveles visibles: con ruta, hasta el tope; sin ruta, todo el edificio
    const tope = ruta?.ok ? ruta.tope : ORDEN[ORDEN.length - 1];
    // abajo: con ruta se empieza en el nivel más bajo que la ruta toca (los de abajo quedan como una sombra en el suelo)
    const piso = ruta?.ok ? ORDEN[Math.min(ORDEN.indexOf(ruta.desde.lv), ORDEN.indexOf(ruta.sala!.lv))] : ORDEN[0];
    const visibles = ORDEN.slice(ORDEN.indexOf(piso), ORDEN.indexOf(tope) + 1);
    BASE = ORDEN.indexOf(piso);
    const activos = new Set(ruta?.ok ? [ruta.desde.lv, ruta.sala!.lv] : [T.lv]);
    const enRuta = new Set(ruta?.ok ? ORDEN.slice(Math.min(ORDEN.indexOf(ruta.desde.lv), ORDEN.indexOf(ruta.sala!.lv)), Math.max(ORDEN.indexOf(ruta.desde.lv), ORDEN.indexOf(ruta.sala!.lv)) + 1) : [T.lv]);
    // los niveles de salida y llegada se separan más; los intermedios se apilan cerca para dar escala a los dos que importan
    ZM = {};
    visibles.forEach((id, i) => { ZM[id] = i === 0 ? 0 : ZM[visibles[i - 1]] + (activos.has(id) || activos.has(visibles[i - 1]) ? GAP : GAP * 0.4); });
    const destFac = (ruta?.sala?.f ?? null) as Tec | null;
    const colRuta = destFac ? COLOR[destFac] : claro ? TINTA : "#ffffff";

    const grupo = new THREE.Group(); scene.add(grupo);
    const box = (x0: number, y0: number, x1: number, y1: number, z0: number, h: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.01, x1 - x0), Math.max(0.01, y1 - y0), h), mat);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z0 + h / 2); grupo.add(m); return m;
    };
    const bordes = (m: THREE.Mesh, color: string, op = 1) => {
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color, transparent: op < 1, opacity: op }));
      e.position.copy(m.position); grupo.add(e); return e;
    };
    const sombra = (m: THREE.Mesh) => { m.userData.fuera = true; return m; };
    const plano = (op: number, color: string) => new THREE.MeshBasicMaterial({ color, transparent: op < 1, opacity: op, depthWrite: op >= 1 });

    for (const id of visibles) {
      const L = LV.find((l) => l.id === id)!;
      const z = zOf(id);
      const act = activos.has(id), via = enRuta.has(id);
      const losa = act ? (claro ? "#ffffff" : "#24242c") : claro ? "#e3dfd8" : "#17171d";
      const opL = act ? 1 : via ? 0.55 : 0.85;
      for (const f of L.foot) bordes(box(f[0], f[1], f[2], f[3], z - 0.6, 0.6, plano(opL, losa)), linea, act ? 0.9 : 0.28);
      // nombre del nivel en el borde oeste de la losa
      const xs = Math.min(...L.foot.map((f) => f[0])), ys = Math.min(...L.foot.map((f) => f[1]));
      const lab = etiqueta(id + (L.fac ? ` · ${({ PIG: "Pigmento", OND: "Onda", LUZ: "Luz", COD: "Código", MAT: "Materia" } as const)[L.fac]}` : ""), { color: act ? (claro ? TINTA : "#fff") : claro ? "#6f6b65" : "#8d8981", size: 56 });
      const hL = (act ? 7 : 5) * escala; lab.scale.set(hL * lab.userData.aspect, hL, 1);
      lab.center.set(1, 0.5); lab.position.set(xs - 4, ys + 6, z + 0.5); grupo.add(lab);
      if (!act) lab.visible = false;
      if (!act) continue;
      // salas del nivel activo: muros bajos; la sala de destino se levanta y toma el color de su facultad
      for (const r of L.rooms) {
        if (r.k === "ext" || SALONES.includes(r.c ?? "")) continue;
        const dest = ruta?.sala?.c === r.c;
        const fc = r.f ? COLOR[r.f] : null;
        const fill = dest ? (fc ?? colRuta) : r.k === "taller" && fc ? fc : r.k === "oscuro" ? (claro ? "#77737c" : "#0b0b0f") : claro ? "#f6f4f0" : "#2e2e37";
        const op = dest ? 1 : r.k === "taller" ? 0.33 : 0.9;
        const h = dest ? 4.2 : 1.6;
        const m = box(r.r[0] + 0.25, r.r[1] + 0.25, r.r[2] - 0.25, r.r[3] - 0.25, z, h, plano(op, fill));
        bordes(m, dest ? "#ffffff" : linea, dest ? 1 : 0.45);
      }
    }
    // sombra del edificio en el suelo cuando la ruta no baja hasta allí
    if (BASE > 1) for (const f of LV[1].foot) sombra(box(f[0], f[1], f[2], f[3], -GAP * 0.55, 0.05, plano(claro ? 0.5 : 0.6, claro ? "#e3dfd8" : "#141419")));
    // núcleos y pozo de luz a lo alto de lo visible
    const zTop = zOf(visibles[visibles.length - 1]) + 4, zBot = BASE > 1 ? -GAP * 0.55 : -1;
    for (const k of ["O", "E"] as const) {
      const r = NUCLEOS[k].r;
      bordes(box(r[0], r[1], r[2], r[3], zBot, zTop - zBot, plano(0.35, claro ? "#cfcbc4" : "#3a3a44")), linea, 0.4);
    }
    bordes(box(POZO[0], POZO[1], POZO[2], POZO[3], zBot, zTop - zBot + 6, plano(claro ? 0.18 : 0.07, claro ? "#7fb4c8" : "#bfe3ff")), claro ? "#7fb4c8" : "#bfe3ff", 0.35);

    // "Estás aquí": el tótem
    const zT = zOf(T.lv);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 6, 24), plano(1, claro ? TINTA : "#ffffff"));
    (pin.material as THREE.MeshBasicMaterial).transparent = true; (pin.material as THREE.MeshBasicMaterial).depthTest = false; pin.renderOrder = 7;
    pin.rotation.x = Math.PI / 2; pin.position.set(T.p[0], T.p[1], zT + 3); grupo.add(pin);
    const anillo = new THREE.Mesh(new THREE.RingGeometry(2.2, 3.0, 48), new THREE.MeshBasicMaterial({ color: claro ? TINTA : "#fff", transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    anillo.position.set(T.p[0], T.p[1], zT + 0.15); grupo.add(anillo);
    const aqui = etiqueta("ESTÁS AQUÍ", { color: claro ? "#fff" : TINTA, bg: claro ? TINTA : "#fff", size: 44, font: `600 44px "Geist Mono", monospace` });
    const hA = 4.6 * escala; aqui.scale.set(hA * aqui.userData.aspect, hA, 1); aqui.center.set(0.5, 0); aqui.position.set(T.p[0], T.p[1], zT + 8); grupo.add(aqui);

    // ruta: tubo que se dibuja de a poco y una cabeza que la recorre
    let tubo: THREE.Mesh | null = null, cabeza: THREE.Mesh | null = null, curva: THREE.CurvePath<THREE.Vector3> | null = null;
    if (ruta?.ok) {
      const pts: THREE.Vector3[] = [];
      const add = (x: number, y: number, z: number) => { const v = new THREE.Vector3(x, y, z); if (!pts.length || pts[pts.length - 1].distanceTo(v) > 0.05) pts.push(v); };
      for (const t of ruta.tramos) {
        if ("lv" in t) t.pts.forEach((p) => add(p[0], p[1], zOf(t.lv) + 0.9));
        else if (t.vertical === "ascensor") {
          const c = t.p0; const k = c[0] < 137 ? "O" : "E"; const r = NUCLEOS[k].r; const cx = (r[0] + r[2]) / 2, cy = r[1] + 2.4;
          add(c[0], c[1], zOf(t.de) + 0.9); add(cx, cy, zOf(t.de) + 0.9); add(cx, cy, zOf(t.a) + 0.9); add(c[0], c[1], zOf(t.a) + 0.9);
        } else { add(t.p0[0], t.p0[1], zOf(t.de) + 0.9); add(t.p1[0], t.p1[1], zOf(t.a) + 0.9); }
      }
      curva = new THREE.CurvePath<THREE.Vector3>();
      for (let i = 1; i < pts.length; i++) curva.add(new THREE.LineCurve3(pts[i - 1], pts[i]));
      const segs = Math.max(60, Math.round(curva.getLength() * 1.5));
      const geo = new THREE.TubeGeometry(curva as unknown as THREE.Curve<THREE.Vector3>, segs, 0.85 * escala, 8, false);
      tubo = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: colRuta, depthTest: false, transparent: true }));
      tubo.renderOrder = 5; grupo.add(tubo);
      cabeza = new THREE.Mesh(new THREE.SphereGeometry(1.9 * escala, 24, 16), new THREE.MeshBasicMaterial({ color: "#ffffff", depthTest: false, transparent: true }));
      cabeza.renderOrder = 6; grupo.add(cabeza);
      // rótulo del destino sobre la sala
      const S = ruta.sala!; const zs = zOf(S.lv);
      const dl = etiqueta(S.c!, { color: destFac === "LUZ" ? TINTA : "#fff", bg: destFac ? COLOR[destFac] : TINTA, size: 60, font: `600 60px "Geist Mono", monospace` });
      const hD = 6 * escala; dl.scale.set(hD * dl.userData.aspect, hD, 1); dl.center.set(0.5, 0);
      dl.position.set((S.r[0] + S.r[2]) / 2, (S.r[1] + S.r[3]) / 2, zs + 9); grupo.add(dl);
    }

    // cámara axonométrica orientada como quien mira la pantalla: lo que está delante del alumno queda arriba
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 4000);
    cam.up.set(0, 0, 1);
    grupo.updateMatrixWorld(true);
    const bb = new THREE.Box3();
    grupo.children.forEach((o) => { if (!o.userData.fuera && !(o instanceof THREE.Sprite)) bb.expandByObject(o); });
    const ctr = bb.getCenter(new THREE.Vector3());
    // esquinas de cada pieza (más justo que la caja general cuando la vista gira)
    const esquinas: THREE.Vector3[] = [];
    grupo.children.forEach((o) => {
      if (o.userData.fuera || o instanceof THREE.Sprite || !(o instanceof THREE.Mesh)) return;
      o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox!;
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) esquinas.push(new THREE.Vector3(x, y, z).applyMatrix4(o.matrixWorld));
    });
    const mira = new THREE.Vector3(T.mira[0], T.mira[1], 0);
    const ajustar = (az: number) => {
      const dir = mira.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), az).normalize();
      const pos = ctr.clone().add(dir.multiplyScalar(400)).add(new THREE.Vector3(0, 0, 250));
      cam.position.copy(pos); cam.lookAt(ctr); cam.updateMatrixWorld();
      // encuadre: proyecta las 8 esquinas de la caja
      const inv = cam.matrixWorldInverse; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const c of esquinas) {
        const v = c.clone().applyMatrix4(inv); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
      }
      const a = W() / H(), pad = 1.16; let w = (x1 - x0) * pad, h = (y1 - y0) * pad;
      if (w / h > a) h = w / a; else w = h * a;
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      cam.left = cx - w / 2; cam.right = cx + w / 2; cam.top = cy + h / 2; cam.bottom = cy - h / 2; cam.updateProjectionMatrix();
    };
    ajustar(0.5);

    const quieto = fijo || (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const t0 = performance.now(); let raf = 0, listo = false;
    const DUR = 4200;
    const tick = () => {
      const t = performance.now() - t0;
      ajustar(0.5 + (quieto ? 0 : Math.sin(t / 9000) * 0.12));
      anillo.scale.setScalar(1 + ((t / 1400) % 1) * 0.8); (anillo.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - ((t / 1400) % 1));
      if (tubo && curva && cabeza) {
        const total = tubo.geometry.index!.count;
        const u = quieto ? 1 : Math.min(1, (t % (DUR + 5000)) / DUR);
        tubo.geometry.setDrawRange(0, Math.max(6, Math.floor((total * u) / 6) * 6));
        cabeza.position.copy(curva.getPointAt(Math.min(0.999, u)));
      }
      renderer.setClearColor(fondo, claro ? 0 : 1);
      renderer.render(scene, cam);
      if (!listo && (t > DUR + 300 || quieto || !tubo)) { listo = true; el.dataset.listo = "1"; onListo?.(); }
      raf = requestAnimationFrame(tick);
    };
    tick();
    const ro = new ResizeObserver(() => renderer.setSize(W(), H())); ro.observe(el);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); renderer.dispose(); el.removeChild(renderer.domElement); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ruta, totemId, claro, fijo]);
  return <div ref={host} style={{ width: "100%", height: "100%", ...style }} role="img" aria-label={ruta?.ok ? `Mapa 3D: ruta desde ${ruta.desde.lv} hasta ${ruta.sala?.c}` : "Mapa 3D del edificio"} />;
}
