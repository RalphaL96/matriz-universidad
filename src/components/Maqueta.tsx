"use client";
// Maqueta del edificio en realidad aumentada y en 3D.
// · 3D: el edificio gira 360° y se recorre arrastrando; cada piso se abre volando los de arriba y su techo.
// · AR (Android/Chrome con WebXR): se coloca sobre una mesa a escala 1:200, 1:400 o 1:800; se gira y escala con los dedos.
// · iPhone (AR Quick Look): se exporta a USDZ el estado actual (piso abierto, techos, despiece) y se abre en la mesa.
// Modelo: un GLB por nivel exportado de Blender (um_cola_fondo_ar.py). Mientras no esté, se dibuja la maqueta
// de planos a partir de niveles.json (los mismos datos de zones.py que usan los tótems).
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { LV, COLOR, FACN, type Sala, type Tec } from "@/lib/mapa";

// ---------- datos
const CX = 129.6, CY = 65; // centro del lote (m, coordenadas de zones.py y de Blender)
type NivelId = string;
const NIVELES = [...LV.map((l) => ({ id: l.id, t: l.t, z: l.z, fac: l.fac as Tec | null })), { id: "CUB", t: "Cubiertas", z: 53.9, fac: null as Tec | null }];
const IDS = NIVELES.map((n) => n.id);
const ALTO = (id: string) => { const i = IDS.indexOf(id); return i < IDS.length - 1 ? NIVELES[i + 1].z - NIVELES[i].z : 4; };
const KIND: Record<string, string> = { taller: "Taller", aula: "Aula", admin: "Decanato y oficinas", comun: "Espacio común", serv: "Servicio", ext: "Exterior", oscuro: "Sala oscura" };
const GRIS: Record<string, string> = { comun: "#cfcbc4", serv: "#8d8984", ext: "#a7c79a", oscuro: "#3a3a44", admin: "#b9b4ac" };
const ESCALAS = [200, 400, 800];
const GAP = 22; // separación del despiece (m)
const FONDO = "#0e0e13";
type SalaL = Sala & { lv: string };
const SALAS: SalaL[] = LV.flatMap((l) => l.rooms.filter((r) => r.c).map((r) => ({ ...r, lv: l.id })));
const nombreSala = (s: SalaL) => (s.n === "Aulas" ? `Aula ${s.c!.split("-")[1]}` : s.n);
const colorSala = (s: SalaL) => (s.f && (s.k === "taller" || s.k === "aula") ? COLOR[s.f] : GRIS[s.k] ?? "#b9b4ac");
// zones.py (x, y) en planta, z altura → three (Y arriba)
const P = (x: number, y: number, z: number) => new THREE.Vector3(x - CX, z, -(y - CY));

const suave = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
class Tw { // valor animado
  a: number; b: number; t0 = 0; d = 1;
  constructor(v: number) { this.a = v; this.b = v; }
  v(t: number) { return this.a + (this.b - this.a) * suave((t - this.t0) / this.d); }
  ir(b: number, t: number, d = 1100, delay = 0) { if (b === this.b) return; this.a = this.v(t); this.b = b; this.t0 = t + delay; this.d = d; }
}

function etiqueta(txt: string, sub: string, color: string) {
  const c = document.createElement("canvas"), g = c.getContext("2d")!;
  const f1 = `700 56px Saira, sans-serif`, f2 = `500 30px "Geist Mono", monospace`;
  g.font = f1; const w1 = g.measureText(txt.toUpperCase()).width; g.font = f2; const w2 = g.measureText(sub.toUpperCase()).width;
  const w = Math.ceil(Math.max(w1, w2)) + 56, h = 140;
  c.width = w; c.height = h;
  g.fillStyle = FONDO; g.fillRect(0, 0, w, h); g.fillStyle = color; g.fillRect(0, 0, 12, h);
  g.fillStyle = "#fff"; g.font = f1; g.textBaseline = "top"; g.fillText(txt.toUpperCase(), 32, 18);
  g.fillStyle = "#cfcbc4"; g.font = f2; g.fillText(sub.toUpperCase(), 32, 90);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.renderOrder = 20; sp.userData.aspect = w / h; sp.center.set(0.5, 0);
  return sp;
}

type Nivel = {
  id: string; i: number; g: THREE.Group; plano: THREE.Group; usos: THREE.Group; glb: THREE.Group | null;
  y: Tw; op: Tw; techoY: Tw; techos: THREE.Object3D[]; altos: THREE.Object3D[]; picks: THREE.Mesh[]; mats: THREE.Material[];
};
type Vista = { nivel: NivelId | null; techos: boolean; despiece: boolean; usos: boolean };
type Api = {
  vista: (v: Vista) => void; sala: (s: SalaL | null, enfocar: boolean) => void; entrar: (s: SalaL) => void; salir: () => void;
  ar: (escala: number) => Promise<void>; finAR: () => void; recolocar: () => void; usdz: (escala: number) => Promise<Blob>; centrar: () => void; tapa: (px: number) => void;
};

export default function Maqueta() {
  const host = useRef<HTMLDivElement>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);
  const [vista, setVista] = useState<Vista>({ nivel: null, techos: false, despiece: false, usos: false });
  const [sala, setSala] = useState<SalaL | null>(null);
  const [dentro, setDentro] = useState(false);
  const [modo, setModo] = useState<"3d" | "ar">("3d");
  const [arOk, setArOk] = useState<boolean | null>(null);
  const [ios, setIos] = useState(false);
  const [escala, setEscala] = useState(400);
  const [colocado, setColocado] = useState(false);
  const [carga, setCarga] = useState<{ hechos: number; total: number; detalle: boolean }>({ hechos: 0, total: 0, detalle: false });
  const [panel, setPanel] = useState(true);
  const [aviso, setAviso] = useState("");
  const vistaRef = useRef(vista);
  useEffect(() => { vistaRef.current = vista; });

  // ---------- escena
  useEffect(() => {
    const el = host.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    renderer.xr.enabled = true;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); scene.background = new THREE.Color(FONDO);
    const camera = new THREE.PerspectiveCamera(40, el.clientWidth / el.clientHeight, 0.5, 4000);
    const lejos = () => Math.max(1, 1.5 / (el.clientWidth / el.clientHeight)); // en vertical, más lejos
    camera.position.set(250, 190, 260).multiplyScalar(lejos());
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 18, 0); controls.enableDamping = true; controls.dampingFactor = 0.08;
    controls.autoRotate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches; controls.autoRotateSpeed = 0.55;
    controls.maxPolarAngle = Math.PI * 0.495; controls.minDistance = 20; controls.maxDistance = 900;
    controls.addEventListener("start", () => { controls.autoRotate = false; });

    scene.add(new THREE.HemisphereLight(0xfff6ea, 0x3a3a44, 1.5));
    const sol = new THREE.DirectionalLight(0xfff1dc, 2.4); sol.position.set(-120, 260, 90); scene.add(sol);
    const rel = new THREE.DirectionalLight(0xc9dcff, 0.6); rel.position.set(160, 80, -140); scene.add(rel);

    // maqueta: en 3D a escala 1 (metros); en AR se escala a la mesa
    const maqueta = new THREE.Group(); scene.add(maqueta);
    const base = new THREE.Mesh(new THREE.BoxGeometry(272, 1.2, 144), new THREE.MeshStandardMaterial({ color: "#2a2a31", roughness: 0.9 }));
    base.position.set(0, -6.6 - 0.6 - 4, 0); // plinto bajo el sótano
    const plinto = new THREE.Group(); plinto.add(base); maqueta.add(plinto);
    const grilla = new THREE.GridHelper(272, 18, 0x55555f, 0x3a3a44); grilla.position.y = -10.55; grilla.scale.z = 144 / 272; plinto.add(grilla);

    const t00 = performance.now(); const ahora = () => performance.now() - t00;
    const niveles: Nivel[] = NIVELES.map((n, i) => {
      const g = new THREE.Group(); g.name = n.id; maqueta.add(g);
      const plano = new THREE.Group(), usos = new THREE.Group(); g.add(plano); g.add(usos); usos.visible = false;
      const L = LV.find((l) => l.id === n.id);
      const h = ALTO(n.id), mats: THREE.Material[] = [], picks: THREE.Mesh[] = [];
      const losa = new THREE.MeshStandardMaterial({ color: "#e9e5de", roughness: 0.85, transparent: true });
      const muro = new THREE.MeshStandardMaterial({ color: "#d9d4cc", roughness: 0.9, transparent: true, opacity: 0.92 });
      const vid = new THREE.MeshStandardMaterial({ color: "#9fb3c8", roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.28, depthWrite: false });
      mats.push(losa, muro, vid);
      const caja = (x0: number, y0: number, x1: number, y1: number, z0: number, hh: number, m: THREE.Material, padre: THREE.Object3D) => {
        const me = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.05, x1 - x0), hh, Math.max(0.05, y1 - y0)), m);
        me.position.copy(P((x0 + x1) / 2, (y0 + y1) / 2, z0 + hh / 2)); padre.add(me); return me;
      };
      if (L) {
        for (const f of L.foot) {
          caja(f[0], f[1], f[2], f[3], n.z - 0.6, 0.6, losa, plano);
          // fachada de vidrio con el color de la facultad en el canto de la losa (la "losa coloreada" del proyecto)
          caja(f[0], f[1], f[2], f[3], n.z, h - 0.6, vid, plano);
          if (n.fac) { const m = new THREE.MeshStandardMaterial({ color: COLOR[n.fac], roughness: 0.6, transparent: true }); mats.push(m); caja(f[0] - 0.05, f[1] - 0.05, f[2] + 0.05, f[3] + 0.05, n.z - 0.65, 0.25, m, plano); }
        }
        for (const r of L.rooms) {
          const s = { ...r, lv: n.id } as SalaL;
          const [x0, y0, x1, y1] = r.r;
          if (r.k !== "ext") {
            // tabiques bajos (maqueta de planos): solo el contorno del local
            const e = 0.25, hh = Math.min(3.2, h - 0.8);
            caja(x0, y0, x1, y0 + e, n.z, hh, muro, plano); caja(x0, y1 - e, x1, y1, n.z, hh, muro, plano);
            caja(x0, y0, x0 + e, y1, n.z, hh, muro, plano); caja(x1 - e, y0, x1, y1, n.z, hh, muro, plano);
          }
          // capa de usos: color por tipo de local, sobre el piso
          const um = new THREE.MeshBasicMaterial({ color: colorSala(s), transparent: true, opacity: 0.85, depthWrite: false });
          mats.push(um);
          const t = caja(x0 + 0.3, y0 + 0.3, x1 - 0.3, y1 - 0.3, n.z + 0.08, 0.06, um, usos); t.renderOrder = 2;
          if (r.c) { // volumen invisible para tocar la sala
            const pk = caja(x0, y0, x1, y1, n.z, h - 0.7, new THREE.MeshBasicMaterial({ visible: false }), g);
            pk.userData.sala = s; picks.push(pk);
          }
        }
      }
      return { id: n.id, i, g, plano, usos, glb: null, y: new Tw(0), op: new Tw(1), techoY: new Tw(0), techos: [], altos: [], picks, mats };
    });

    // ---------- modelo detallado (GLB por nivel)
    const draco = new DRACOLoader(); draco.setDecoderPath("/draco/");
    const loader = new GLTFLoader(); loader.setDRACOLoader(draco);
    let vivo = true;
    fetch("/ar/manifiesto.json").then((r) => (r.ok ? r.json() : null)).then(async (man: { niveles: { id: string; archivo: string }[] } | null) => {
      if (!man || !vivo) return;
      const lista = man.niveles.filter((x) => IDS.includes(x.id));
      // primero planta baja y los pisos bajos: lo que se ve antes desde la mesa
      const orden = ["PB", "S1", "N1", "N2", "N3", "N4", "N5", "N6", "N7", "N8", "CUB"];
      lista.sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
      setCarga({ hechos: 0, total: lista.length, detalle: true });
      let hechos = 0;
      for (const x of lista) {
        try {
          const gl = await loader.loadAsync(`/ar/${x.archivo}`);
          if (!vivo) return;
          const N = niveles.find((n) => n.id === x.id)!;
          // fuera lo que no cabe en la maqueta: montaña del Ávila, cielo, terreno gigante (en coordenadas del GLB: z = −y)
          gl.scene.updateMatrixWorld(true);
          const quitar: THREE.Object3D[] = [], bx = new THREE.Box3(), sz = new THREE.Vector3(), cc = new THREE.Vector3();
          gl.scene.traverse((o) => {
            if (!(o as THREE.Mesh).isMesh) return;
            bx.setFromObject(o); bx.getSize(sz); bx.getCenter(cc);
            if (sz.x > 330 || sz.z > 280 || sz.y > 120 || cc.x < -45 || cc.x > 305 || cc.z < -200 || cc.z > 70) quitar.push(o);
          });
          quitar.forEach((o) => o.removeFromParent());
          const g = new THREE.Group(); g.position.set(-CX, 0, CY); g.add(gl.scene); N.g.add(g); N.glb = g;
          gl.scene.traverse((o) => {
            const tag = (o.userData && (o.userData.um_tag as string)) || "";
            if (tag === "techo") N.techos.push(o); else if (tag === "alto") N.altos.push(o);
            const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
            if (m) for (const mm of Array.isArray(m) ? m : [m]) {
              // vidrio con transmisión: caro en el teléfono; se cambia por transparencia simple
              const ph = mm as THREE.MeshPhysicalMaterial;
              if (ph.transmission > 0) { ph.transmission = 0; ph.opacity = Math.min(ph.opacity, 0.3); ph.depthWrite = false; }
              mm.userData.tr0 = mm.transparent || mm.opacity < 1; N.mats.push(mm);
            }
          });
          N.plano.visible = false;
        } catch { /* se queda la maqueta de planos */ }
        hechos++; setCarga({ hechos, total: lista.length, detalle: true });
      }
    }).catch(() => {});

    // ---------- estado de la vista
    let V: Vista = vistaRef.current;
    const aplicar = (v: Vista, inmediato = false) => {
      V = v; const t = inmediato ? -1e9 : ahora();
      const iSel = v.nivel ? IDS.indexOf(v.nivel) : -1;
      niveles.forEach((N, i) => {
        let y = 0, op = 1;
        if (v.despiece) y = i * GAP;
        if (iSel >= 0 && i > iSel) { y = (v.despiece ? i * GAP : 0) + 140 + (i - iSel) * 26; op = 0; }
        if (v.techos && N.id === "CUB") { y = 160; op = 0; }
        N.y.ir(y, t, 1300, iSel >= 0 && i > iSel ? (i - iSel) * 70 : 0); N.op.ir(op, t, 1100);
        const vuelaTecho = (iSel === i) || (v.techos && iSel < 0) || (v.despiece && v.techos);
        N.techoY.ir(vuelaTecho ? 60 : 0, t, 1100);
        N.usos.visible = v.usos;
      });
    };
    aplicar(V, true);

    // ---------- sala resaltada
    const marca = new THREE.Group(); scene.add(marca); marca.visible = false;
    let marcaNivel: Nivel | null = null;
    const marcar = (s: SalaL | null) => {
      marca.clear(); marca.visible = !!s; marcaNivel = null;
      if (!s) return;
      const N = niveles.find((n) => n.id === s.lv)!; marcaNivel = N;
      const z = NIVELES[N.i].z, h = ALTO(N.id) - 0.7;
      const [x0, y0, x1, y1] = s.r;
      const col = colorSala(s);
      const geo = new THREE.BoxGeometry(x1 - x0, h, y1 - y0);
      const caja = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.22, depthWrite: false }));
      const bor = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: col }));
      const c = P((x0 + x1) / 2, (y0 + y1) / 2, z + h / 2); caja.position.copy(c); bor.position.copy(c);
      const lab = etiqueta(nombreSala(s), `${s.c} · ${s.f ? FACN[s.f] : KIND[s.k] ?? ""}`, col);
      lab.position.copy(P((x0 + x1) / 2, (y0 + y1) / 2, z + h + 2));
      marca.add(caja, bor, lab);
      marca.userData.lab = lab;
    };

    // ---------- cámara 3D
    const cam = { desde: new THREE.Vector3(), hasta: new THREE.Vector3(), tDesde: new THREE.Vector3(), tHasta: new THREE.Vector3(), t0: -1, d: 1200 };
    const volar = (pos: THREE.Vector3, target: THREE.Vector3, d = 1200) => {
      cam.desde.copy(camera.position); cam.hasta.copy(pos); cam.tDesde.copy(controls.target); cam.tHasta.copy(target); cam.t0 = ahora(); cam.d = d;
      controls.autoRotate = false;
    };
    let ojo = false;
    const salir = () => {
      if (!ojo) return; ojo = false;
      controls.enableZoom = true; controls.enablePan = true; controls.minDistance = 20; controls.rotateSpeed = 1;
      controls.maxPolarAngle = Math.PI * 0.495; camera.fov = 40; camera.near = 0.5; camera.updateProjectionMatrix();
      volar(new THREE.Vector3(170, 150, 190).multiplyScalar(lejos()), new THREE.Vector3(0, 18, 0));
    };
    const yNivel = (N: Nivel) => N.y.b; // altura final del nivel tras la animación

    // ---------- AR
    let sesion: XRSession | null = null, hitSrc: XRHitTestSource | null = null, colocadoAR = false;
    const reticula = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.08, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    reticula.matrixAutoUpdate = false; reticula.visible = false; scene.add(reticula);
    const ctrl = renderer.xr.getController(0); scene.add(ctrl);
    let escalaAR = 400;
    const ponerEscala = () => { const s = 1 / escalaAR; maqueta.scale.setScalar(s); };
    const tocarSala = (ray: THREE.Raycaster) => {
      const iSel = V.nivel ? IDS.indexOf(V.nivel) : -1;
      const cand = niveles.filter((N) => N.op.b > 0.5 && (iSel < 0 || N.i === iSel)).flatMap((N) => N.picks);
      const hit = ray.intersectObjects(cand, false)[0];
      return hit ? (hit.object.userData.sala as SalaL) : null;
    };
    ctrl.addEventListener("select", () => {
      if (!sesion) return;
      if (!colocadoAR) {
        if (!reticula.visible) return;
        const p = new THREE.Vector3().setFromMatrixPosition(reticula.matrix);
        maqueta.position.copy(p).add(new THREE.Vector3(0, (10.6) / escalaAR, 0)); // el plinto apoya en la mesa
        const cp = new THREE.Vector3(); camera.getWorldPosition(cp);
        maqueta.rotation.set(0, Math.atan2(cp.x - p.x, cp.z - p.z), 0);
        maqueta.visible = true; colocadoAR = true; reticula.visible = false; setColocado(true); return;
      }
      const ray = new THREE.Raycaster(); const m = new THREE.Matrix4().identity().extractRotation(ctrl.matrixWorld);
      ray.ray.origin.setFromMatrixPosition(ctrl.matrixWorld); ray.ray.direction.set(0, 0, -1).applyMatrix4(m);
      const s = tocarSala(ray);
      if (s) { setSala(s); marcar(s); }
    });

    // gestos en AR sobre la capa de interfaz: 1 dedo gira, 2 dedos escalan
    let toques: { x: number; y: number }[] = [], rot0 = 0, dist0 = 0, esc0 = 400;
    const tStart = (e: TouchEvent) => {
      if (!sesion || !colocadoAR || (e.target as HTMLElement).closest("[data-ui]")) return;
      toques = Array.from(e.touches).map((t) => ({ x: t.clientX, y: t.clientY })); rot0 = maqueta.rotation.y; esc0 = escalaAR;
      if (toques.length === 2) dist0 = Math.hypot(toques[0].x - toques[1].x, toques[0].y - toques[1].y);
    };
    const tMove = (e: TouchEvent) => {
      if (!sesion || !colocadoAR || !toques.length) return;
      const ts = Array.from(e.touches);
      if (ts.length === 1 && toques.length === 1) maqueta.rotation.y = rot0 + (ts[0].clientX - toques[0].x) * 0.012;
      if (ts.length === 2 && dist0 > 0) {
        const d = Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY);
        escalaAR = Math.min(1600, Math.max(100, esc0 * dist0 / d)); ponerEscala();
      }
    };
    const tEnd = () => { toques = []; setEscala(Math.round(escalaAR)); };
    const capa = raiz.current!;
    capa.addEventListener("touchstart", tStart, { passive: true }); capa.addEventListener("touchmove", tMove, { passive: true }); capa.addEventListener("touchend", tEnd);

    const finAR = () => { sesion?.end().catch(() => {}); };
    const alTerminarAR = () => {
      sesion = null; hitSrc = null; colocadoAR = false; reticula.visible = false;
      maqueta.scale.setScalar(1); maqueta.position.set(0, 0, 0); maqueta.rotation.set(0, 0, 0); maqueta.visible = true;
      scene.background = new THREE.Color(FONDO); plinto.visible = true; camera.near = 0.5; camera.far = 4000; camera.updateProjectionMatrix();
      setModo("3d"); setColocado(false); setTimeout(onResize, 50);
    };

    // ---------- bucle
    const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2();
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e: PointerEvent) => {
      if (!down || sesion) return; const mov = Math.hypot(e.clientX - down.x, e.clientY - down.y); down = null;
      if (mov > 6 || ojo) return;
      const r = renderer.domElement.getBoundingClientRect();
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      const s = tocarSala(ray);
      setSala(s); marcar(s);
      if (s && !V.nivel) setVista((v) => ({ ...v, nivel: s.lv }));
    };
    renderer.domElement.addEventListener("pointerdown", onDown); renderer.domElement.addEventListener("pointerup", onUp);

    renderer.setAnimationLoop((_, frame) => {
      const t = ahora();
      for (const N of niveles) {
        N.g.position.y = N.y.v(t);
        const op = N.op.v(t); N.g.visible = op > 0.02;
        for (const m of N.mats) { const o0 = (m.userData.op0 ??= m.opacity); m.opacity = o0 * op; if (m.userData.tr0 !== undefined) m.transparent = m.userData.tr0 || op < 0.999; }
        const ty = N.techoY.v(t), fade = Math.max(0, 1 - ty / 40);
        for (const o of N.techos) { o.position.y = (o.userData.y0 ??= o.position.y) + ty; o.visible = fade > 0.02; }
        const iSel = V.nivel ? IDS.indexOf(V.nivel) : -1;
        const ocultarAltos = iSel >= 0 || V.despiece;
        for (const o of N.altos) o.visible = !ocultarAltos;
        for (const pk of N.picks) pk.updateMatrixWorld();
      }
      if (marcaNivel) {
        marca.position.y = marcaNivel.g.position.y; marca.visible = marcaNivel.g.visible;
        const lab = marca.userData.lab as THREE.Sprite | undefined;
        if (lab) { const d = camera.position.distanceTo(lab.getWorldPosition(new THREE.Vector3())); const k = sesion ? 0.035 : Math.max(4, d * 0.045); lab.scale.set(k * lab.userData.aspect, k, 1); if (sesion) lab.scale.multiplyScalar(escalaAR); }
      }
      if (cam.t0 >= 0) {
        const k = suave((t - cam.t0) / cam.d);
        camera.position.lerpVectors(cam.desde, cam.hasta, k); controls.target.lerpVectors(cam.tDesde, cam.tHasta, k);
        if (k >= 1) cam.t0 = -1;
      }
      if (sesion && frame) {
        const ref = renderer.xr.getReferenceSpace();
        if (hitSrc && ref && !colocadoAR) {
          const hs = frame.getHitTestResults(hitSrc);
          if (hs.length) { const pose = hs[0].getPose(ref); if (pose) { reticula.visible = true; reticula.matrix.fromArray(pose.transform.matrix); } }
          else reticula.visible = false;
        }
      } else controls.update();
      renderer.render(scene, camera);
    });

    let tapaPx = 0; // alto del panel inferior: el centro de la vista sube para que la maqueta no quede debajo
    const encuadre = () => {
      const w = el.clientWidth, h = el.clientHeight; camera.aspect = w / h;
      if (tapaPx > 0 && !sesion) camera.setViewOffset(w, h, 0, Math.min(h * 0.3, tapaPx * 0.45), w, h); else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };
    const onResize = () => { if (sesion) return; renderer.setSize(el.clientWidth, el.clientHeight); encuadre(); };
    window.addEventListener("resize", onResize);

    api.current = {
      vista: (v) => {
        const antes = V; aplicar(v);
        if (sesion || ojo) return;
        if (v.despiece !== antes.despiece) volar((v.despiece ? new THREE.Vector3(300, 340, 330) : new THREE.Vector3(250, 190, 260)).multiplyScalar(lejos()), new THREE.Vector3(0, v.despiece ? 95 : 18, 0));
        else if (v.nivel && v.nivel !== antes.nivel) {
          // encuadra el piso abierto desde arriba, en diagonal
          const N = niveles.find((n) => n.id === v.nivel)!; const zc = NIVELES[N.i].z + N.y.b;
          const dir = camera.position.clone().sub(controls.target).setY(0).normalize();
          volar(new THREE.Vector3(0, zc, 0).add(dir.multiplyScalar(190 * lejos())).add(new THREE.Vector3(0, 170 * lejos(), 0)), new THREE.Vector3(0, zc, 0));
        } else if (!v.nivel && antes.nivel) volar(new THREE.Vector3(250, 190, 260).multiplyScalar(lejos()), new THREE.Vector3(0, 18, 0));
      },
      sala: (s, enfocar) => {
        marcar(s);
        if (s && enfocar && !sesion && !ojo) {
          const [x0, y0, x1, y1] = s.r; const N = niveles.find((n) => n.id === s.lv)!;
          const c = P((x0 + x1) / 2, (y0 + y1) / 2, NIVELES[N.i].z + yNivel(N));
          const r = Math.max(x1 - x0, y1 - y0);
          const dir = camera.position.clone().sub(controls.target).setY(0).normalize();
          volar(c.clone().add(dir.multiplyScalar(r * 2.2 + 60)).add(new THREE.Vector3(0, r * 1.5 + 55, 0)), c);
        }
      },
      entrar: (s) => {
        if (sesion) return;
        const [x0, y0, x1, y1] = s.r; const N = niveles.find((n) => n.id === s.lv)!;
        const ojoP = P((x0 + x1) / 2, (y0 + y1) / 2, NIVELES[N.i].z + yNivel(N) + 1.6);
        ojo = true; marca.visible = false; marcaNivel = null;
        controls.enableZoom = false; controls.enablePan = false; controls.minDistance = 0.01; controls.rotateSpeed = -0.35;
        controls.maxPolarAngle = Math.PI * 0.8; camera.fov = 70; camera.near = 0.05; camera.updateProjectionMatrix();
        const mira = P(x1, (y0 + y1) / 2, NIVELES[N.i].z + yNivel(N) + 1.6);
        const dir = mira.clone().sub(ojoP).normalize();
        volar(ojoP.clone().sub(dir.multiplyScalar(0.05)), ojoP, 1500);
      },
      salir,
      centrar: () => { if (!sesion) { salir(); volar(new THREE.Vector3(250, 190, 260).multiplyScalar(lejos()), new THREE.Vector3(0, 18, 0)); } },
      tapa: (px) => { tapaPx = px; encuadre(); },
      ar: async (esc) => {
        const xr = navigator.xr; if (!xr) throw new Error("sin WebXR");
        escalaAR = esc;
        const s = await xr.requestSession("immersive-ar", { requiredFeatures: ["hit-test"], optionalFeatures: ["dom-overlay", "local-floor"], domOverlay: { root: raiz.current! } } as XRSessionInit);
        sesion = s; ojo = false; controls.enabled = true;
        renderer.xr.setReferenceSpaceType("local");
        await renderer.xr.setSession(s);
        scene.background = null; camera.near = 0.01; camera.far = 50; camera.updateProjectionMatrix();
        maqueta.visible = false; ponerEscala(); colocadoAR = false;
        const vs = await s.requestReferenceSpace("viewer");
        hitSrc = (await s.requestHitTestSource?.({ space: vs })) ?? null;
        s.addEventListener("end", alTerminarAR);
        setModo("ar");
      },
      finAR,
      recolocar: () => { colocadoAR = false; maqueta.visible = false; setColocado(false); },
      usdz: async (esc) => {
        const { USDZExporter } = await import("three/examples/jsm/exporters/USDZExporter.js");
        // copia del estado actual, sin la maqueta de planos si ya hay modelo detallado, a escala de mesa
        const out = new THREE.Group(); out.scale.setScalar(1 / esc);
        for (const N of niveles) {
          if (N.op.b < 0.5) continue;
          const g = new THREE.Group(); g.position.y = N.y.b; out.add(g);
          const fuente = N.glb ?? N.plano;
          fuente.updateMatrixWorld(true);
          fuente.traverse((o) => {
            const me = o as THREE.Mesh; if (!me.isMesh || !me.visible) return;
            const esTecho = N.techos.some((tt) => { let p: THREE.Object3D | null = o; while (p) { if (p === tt) return true; p = p.parent; } return false; });
            if (esTecho && N.techoY.b > 0) return;
            const mm = Array.isArray(me.material) ? me.material[0] : me.material;
            const std = mm instanceof THREE.MeshStandardMaterial ? mm.clone() : new THREE.MeshStandardMaterial({ color: (mm as THREE.MeshBasicMaterial).color ?? 0xdddddd });
            std.transparent = false; std.opacity = 1;
            const c = new THREE.Mesh(me.geometry, std);
            const local = new THREE.Matrix4().copy(N.g.matrixWorld).invert().multiply(me.matrixWorld);
            local.decompose(c.position, c.quaternion, c.scale); g.add(c);
          });
          if (N.usos.visible) N.usos.children.forEach((u) => { const m = u as THREE.Mesh; const c = new THREE.Mesh(m.geometry, new THREE.MeshStandardMaterial({ color: (m.material as THREE.MeshBasicMaterial).color })); c.position.copy(m.position); g.add(c); });
        }
        const ab = await new USDZExporter().parseAsync(out);
        return new Blob([ab as unknown as ArrayBuffer], { type: "model/vnd.usdz+zip" });
      },
    };

    return () => {
      vivo = false; renderer.setAnimationLoop(null); sesion?.end().catch(() => {});
      window.removeEventListener("resize", onResize);
      capa.removeEventListener("touchstart", tStart); capa.removeEventListener("touchmove", tMove); capa.removeEventListener("touchend", tEnd);
      controls.dispose(); renderer.dispose(); draco.dispose(); el.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => { api.current?.vista(vista); }, [vista]);
  useEffect(() => {
    const p = panelRef.current; if (!p) { api.current?.tapa(0); return; }
    const ro = new ResizeObserver(() => api.current?.tapa(p.offsetHeight)); ro.observe(p);
    return () => ro.disconnect();
  }, [dentro, modo]);
  useEffect(() => {
    const esIos = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.userAgent.includes("Mac") && navigator.maxTouchPoints > 1);
    const xr = navigator.xr;
    (xr ? xr.isSessionSupported("immersive-ar").catch(() => false) : Promise.resolve(false)).then((ok) => { setIos(esIos); setArOk(ok); });
  }, []);

  const elegirSala = useCallback((s: SalaL | null) => { setSala(s); api.current?.sala(s, true); }, []);
  const abrirNivel = (id: string | null) => { setVista((v) => ({ ...v, nivel: v.nivel === id ? null : id })); setSala(null); api.current?.sala(null, false); if (dentro) { api.current?.salir(); setDentro(false); } };
  const salasNivel = useMemo(() => (vista.nivel ? SALAS.filter((s) => s.lv === vista.nivel) : []), [vista.nivel]);
  const N = vista.nivel ? NIVELES.find((n) => n.id === vista.nivel)! : null;

  const verAR = async () => {
    setAviso("");
    if (arOk) { try { await api.current?.ar(escala); } catch { setAviso("No se pudo abrir la cámara. Revisa el permiso de cámara del navegador."); } return; }
    if (ios) {
      setAviso("Preparando el modelo para tu mesa…");
      try {
        const blob = await api.current!.usdz(escala);
        const a = document.createElement("a"); a.rel = "ar"; a.href = URL.createObjectURL(blob);
        a.appendChild(document.createElement("img")); document.body.appendChild(a); a.click(); a.remove();
        setAviso("");
      } catch { setAviso("No se pudo preparar el modelo para AR Quick Look."); }
      return;
    }
    setAviso("Este navegador no abre realidad aumentada. Usa Chrome en Android o Safari en iPhone; aquí puedes recorrer la maqueta en 3D.");
  };

  const ui = (extra?: React.CSSProperties): React.CSSProperties => ({ background: "rgba(14,14,19,.86)", color: "#fff", backdropFilter: "blur(8px)", ...extra });
  const btn = (activo: boolean, color?: string): React.CSSProperties => ({ padding: "8px 10px", border: `1px solid ${activo ? "#fff" : "rgba(255,255,255,.28)"}`, background: activo ? "#fff" : "transparent", color: activo ? FONDO : "#fff", fontFamily: "'Geist Mono', monospace", fontSize: 11, letterSpacing: ".06em", textTransform: "uppercase", display: "inline-flex", gap: 8, alignItems: "center", boxShadow: color ? `inset 4px 0 0 ${color}` : undefined });

  return (
    <div ref={raiz} style={{ position: "fixed", inset: 0, background: modo === "ar" ? "transparent" : FONDO, color: "#fff", overflow: "hidden", touchAction: "none" }}>
      <div ref={host} style={{ position: "absolute", inset: 0 }} aria-label="Maqueta 3D del edificio de la Universidad Matriz" role="img" />

      {/* cabecera */}
      <div data-ui style={ui({ position: "absolute", top: 0, left: 0, right: 0, padding: "12px 16px", display: "flex", alignItems: "center", gap: 12, justifyContent: "space-between" })}
        onPointerDown={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
          {modo === "3d" && <a href="/edificio" className="mo" style={{ fontSize: 12, color: "#cfcbc4" }} aria-label="Volver a Edificio">←</a>}
          <div style={{ minWidth: 0 }}>
            <p className="sc" style={{ fontSize: 22 }}>Maqueta UM</p>
            <p className="mo" style={{ fontSize: 10.5, color: "#9a968f" }}>
              {modo === "ar" ? (colocado ? `Escala 1:${escala} · 1 dedo gira · 2 dedos escalan` : "Mueve el teléfono y toca la mesa para colocarla") : dentro ? "Arrastra para mirar alrededor" : `Arrastra para girar 360° · toca una sala`}
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {modo === "ar" ? (
            <>
              {colocado && <button style={btn(false)} onClick={() => api.current?.recolocar()}>Recolocar</button>}
              <button style={btn(true)} onClick={() => api.current?.finAR()}>Salir de AR</button>
            </>
          ) : dentro ? (
            <button style={btn(true)} onClick={() => { api.current?.salir(); setDentro(false); }}>Salir de la sala</button>
          ) : (
            <button style={btn(true)} onClick={verAR}>Ver en AR</button>
          )}
        </div>
      </div>

      {aviso && <p data-ui className="mo" role="status" style={ui({ position: "absolute", top: 76, left: 16, right: 16, padding: "10px 12px", fontSize: 11.5, maxWidth: 520 })}>{aviso}</p>}
      {carga.detalle && carga.hechos < carga.total && (
        <p className="mo" style={{ position: "absolute", top: 80, right: 16, fontSize: 10.5, color: "#9a968f" }}>Cargando modelo · {carga.hechos}/{carga.total}</p>
      )}

      {/* panel de pisos y salas */}
      {!dentro && (
        <div data-ui ref={panelRef} style={ui({ position: "absolute", left: 0, right: 0, bottom: 0, padding: "12px 16px calc(14px + env(safe-area-inset-bottom))", maxHeight: panel ? "52vh" : 56, overflow: "auto" })}
          onPointerDown={(e) => e.stopPropagation()}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <button style={btn(false)} onClick={() => setPanel((p) => !p)} aria-expanded={panel}>{panel ? "▾ Panel" : "▴ Panel"}</button>
            <button style={btn(vista.techos)} aria-pressed={vista.techos} onClick={() => setVista((v) => ({ ...v, techos: !v.techos }))}>Volar techos</button>
            <button style={btn(vista.despiece)} aria-pressed={vista.despiece} onClick={() => setVista((v) => ({ ...v, despiece: !v.despiece }))}>Despiece</button>
            <button style={btn(vista.usos)} aria-pressed={vista.usos} onClick={() => setVista((v) => ({ ...v, usos: !v.usos }))}>Colores por uso</button>
            {modo === "3d" && <button style={btn(false)} onClick={() => api.current?.centrar()}>Centrar</button>}
            {modo === "3d" && (arOk || ios) && (
              <label className="mo" style={{ fontSize: 11, color: "#cfcbc4", display: "inline-flex", gap: 6, alignItems: "center" }}>Escala
                <select value={escala} onChange={(e) => setEscala(Number(e.target.value))} style={{ background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,.28)", padding: "8px 6px", fontFamily: "inherit" }}>
                  {ESCALAS.map((e) => <option key={e} value={e} style={{ color: FONDO }}>1:{e} · {Math.round(272 / e * 100)} cm</option>)}
                </select>
              </label>
            )}
          </div>

          {panel && (
            <>
              <div role="tablist" aria-label="Piso" style={{ display: "flex", gap: 4, marginTop: 12, overflowX: "auto" }}>
                <button role="tab" aria-selected={!vista.nivel} style={{ ...btn(!vista.nivel), flex: "0 0 auto" }} onClick={() => abrirNivel(null)}>Todo</button>
                {[...NIVELES].filter((n) => n.id !== "CUB").map((n) => (
                  <button key={n.id} role="tab" aria-selected={vista.nivel === n.id} onClick={() => abrirNivel(n.id)}
                    style={{ ...btn(vista.nivel === n.id, n.fac ? COLOR[n.fac] : "#9a968f"), flex: "0 0 auto", paddingLeft: 14 }}>{n.id}</button>
                ))}
              </div>

              {N && (
                <div style={{ marginTop: 12 }}>
                  <p className="sc" style={{ fontSize: 20 }}>{N.id} · {N.fac ? `${FACN[N.fac]} · ` : ""}{N.t}</p>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 6, marginTop: 8 }}>
                    {salasNivel.map((s) => (
                      <button key={s.c} onClick={() => elegirSala(sala?.c === s.c ? null : s)} aria-pressed={sala?.c === s.c}
                        style={{ textAlign: "left", padding: "8px 10px", border: `1px solid ${sala?.c === s.c ? "#fff" : "rgba(255,255,255,.18)"}`, boxShadow: `inset 4px 0 0 ${colorSala(s)}`, background: sala?.c === s.c ? "rgba(255,255,255,.12)" : "transparent", color: "#fff" }}>
                        <span style={{ display: "block", fontSize: 14, lineHeight: 1.2 }}>{nombreSala(s)}</span>
                        <span className="mo" style={{ fontSize: 10, color: "#9a968f" }}>{s.c} · {KIND[s.k] ?? s.k}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {sala && (
                <div style={{ marginTop: 12, borderTop: "1px solid rgba(255,255,255,.18)", paddingTop: 10, display: "flex", gap: 12, alignItems: "center", justifyContent: "space-between", flexWrap: "wrap" }}>
                  <div>
                    <p className="sc" style={{ fontSize: 22 }}>{nombreSala(sala)}</p>
                    <p className="mo" style={{ fontSize: 10.5, color: "#9a968f" }}>{sala.c} · {sala.f ? FACN[sala.f] : "Edificio"} · {KIND[sala.k] ?? sala.k} · {Math.round((sala.r[2] - sala.r[0]) * (sala.r[3] - sala.r[1]))} m²</p>
                  </div>
                  {modo === "3d" && <button style={btn(true)} onClick={() => { setDentro(true); api.current?.entrar(sala); }}>Entrar · vista 360°</button>}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
