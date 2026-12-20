"use client";
// La ruta en el teléfono: el alumno acerca el teléfono al anillo NFC del tótem más cercano (o escanea su QR),
// así la app sabe dónde está, y ve el mismo mapa 3D que la pantalla, con los pisos de más quitados.
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Mapa3D from "@/components/Mapa3D";
import Icon from "@/components/Icon";
import { ALUMNA } from "@/lib/store";
import { ALUMNOS, COLOR, SALAS, TOTEMS, ORDEN, ruta as calcular, sala } from "@/lib/mapa";

type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type Lector = { scan: (o?: { signal?: AbortSignal }) => Promise<void>; onreading: ((e: { message: { records: { recordType: string; data?: DataView }[] } }) => void) | null; onreadingerror: (() => void) | null };

// La etiqueta NFC del anillo del tótem guarda la dirección de la ruta: …/app/ruta?desde=N3-O
function totemDe(texto: string) { return texto.match(/desde=([A-Z0-9]+-[OE])/)?.[1] ?? null; }

function Anillo({ color }: { color: string }) {
  return (
    <div aria-hidden style={{ position: "relative", width: 168, height: 168, margin: "8px auto 0" }}>
      {[0, 1, 2].map((i) => (
        <span key={i} className="nfc-onda" style={{ position: "absolute", inset: 0, border: `2px solid ${color}`, borderRadius: "50%", animationDelay: `${i * 0.6}s` }} />
      ))}
      <span style={{ position: "absolute", inset: 46, borderRadius: "50%", background: color }} />
      <svg viewBox="0 0 76 76" style={{ position: "absolute", inset: 46 }}><path d="M30 26c6 6 6 18 0 24M38 20c10 10 10 26 0 36M46 14c14 14 14 34 0 48" fill="none" stroke="#0e0e13" strokeWidth="3.5" strokeLinecap="square" /></svg>
      <style>{`.nfc-onda{animation:nfc 1.8s ease-out infinite;opacity:0}@keyframes nfc{0%{transform:scale(.45);opacity:.9}100%{transform:scale(1);opacity:0}}@media (prefers-reduced-motion:reduce){.nfc-onda{animation:none;opacity:.35}}`}</style>
    </div>
  );
}

export default function Ruta() {
  const q = useSearchParams();
  const router = useRouter();
  const yo = ALUMNOS.find((a) => a.id === ALUMNA.id)!;
  const desde = q.get("desde");
  const a = q.get("a") ?? yo.sala;
  const acc = q.get("acc") === "1";
  const ir = (cambios: Record<string, string | null>) => {
    const p = new URLSearchParams(q.toString());
    for (const [k, v] of Object.entries(cambios)) { if (v === null) p.delete(k); else p.set(k, v); }
    router.replace(`/app/ruta?${p.toString()}`, { scroll: false });
  };
  const R = useMemo(() => (desde ? calcular(desde, a, acc) : null), [desde, a, acc]);
  const S = sala(a);
  const esMia = a === yo.sala;

  // lectura NFC: Web NFC (Chrome en Android). ?nfc=1 deja la pantalla en espera, para las capturas del manual
  const [aviso, setAviso] = useState("");
  const [nfc, setNfc] = useState(q.get("nfc") === "1");
  useEffect(() => {
    if (!nfc || q.get("nfc") === "1") return;
    const NR = (window as unknown as { NDEFReader?: new () => Lector }).NDEFReader;
    if (!NR) return;
    const corte = new AbortController(); const r = new NR();
    r.onreading = (e) => {
      const td = new TextDecoder();
      const id = e.message.records.map((x) => (x.data ? totemDe(td.decode(x.data)) : null)).find(Boolean);
      if (id) { corte.abort(); setNfc(false); ir({ desde: id }); }
    };
    r.onreadingerror = () => setAviso("No se pudo leer el anillo. Vuelve a acercar el teléfono.");
    r.scan({ signal: corte.signal }).catch(() => { setAviso("Sin permiso para NFC. Escanea el QR del tótem."); setNfc(false); });
    return () => corte.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nfc]);

  // escáner del QR del tótem con la cámara (BarcodeDetector, donde exista)
  const [escaneando, setEscaneando] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (!escaneando) return;
    let stream: MediaStream | null = null, vivo = true;
    const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
    if (!BD) return;
    const det = new BD({ formats: ["qr_code"] });
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }).then(async (s) => {
      stream = s; if (!video.current) return; video.current.srcObject = s; await video.current.play();
      while (vivo) {
        const r = await det.detect(video.current).catch(() => []);
        const m = r.map((x) => totemDe(x.rawValue)).find(Boolean);
        if (m) { setEscaneando(false); ir({ desde: m }); break; }
        await new Promise((ok) => setTimeout(ok, 250));
      }
    }).catch(() => { setAviso("Sin permiso de cámara. Elige el tótem en la lista."); setEscaneando(false); });
    return () => { vivo = false; stream?.getTracks().forEach((t) => t.stop()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [escaneando]);

  const destinos = SALAS.filter((s) => s.k !== "serv" && s.k !== "ext");
  return (
    <main style={{ padding: "52px 20px 24px" }}>
      <Link href="/app/edificio" className="mo mut" style={{ fontSize: 10.5 }}>← Edificio</Link>
      <h1 className="sa" style={{ fontSize: 40, marginTop: 10 }}>Cómo llegar</h1>

      <section className="dark" style={{ marginTop: 16, padding: 16 }} aria-label="Destino">
        <p className="mo mut" style={{ fontSize: 10.5 }}>{esMia ? `Tu próxima clase · ${yo.hora}` : "Destino"}</p>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
          <span style={{ width: 14, height: 14, background: S?.f ? COLOR[S.f] : "#fff" }} />
          <p className="sc" style={{ fontSize: 26 }}>{esMia ? yo.clase : S?.nombre}</p>
        </div>
        <p className="mo" style={{ fontSize: 10.5, color: "var(--sub-d)", marginTop: 8 }}>{a} · {S?.nombre} · nivel {S?.lv}</p>
        <label className="mo" style={{ display: "block", fontSize: 10, marginTop: 12, color: "var(--mut-d)" }}>Otro destino
          <select value={a} onChange={(e) => ir({ a: e.target.value })} style={{ display: "block", width: "100%", marginTop: 6, padding: 10, background: "#1c1c22", color: "#fff", border: "1px solid #ffffff55", fontFamily: "Geist" }}>
            {ORDEN.map((lv) => (
              <optgroup key={lv} label={lv}>{destinos.filter((s) => s.lv === lv).map((s) => <option key={s.c} value={s.c!}>{s.c} · {s.nombre}</option>)}</optgroup>
            ))}
          </select>
        </label>
      </section>

      {!desde ? (
        <section style={{ marginTop: 16 }} aria-label="Dónde estás">
          <p style={{ fontSize: 15, lineHeight: 1.45 }}>Acerca el teléfono al anillo de color del tótem más cercano. Hay uno junto a cada puerta de núcleo, en todos los niveles.</p>
          {nfc ? (
            <div role="status" style={{ marginTop: 12, padding: "16px 16px 18px", background: "var(--ink)", color: "#fff", textAlign: "center" }}>
              <Anillo color={S?.f ? COLOR[S.f] : "#fff"} />
              <p className="sc" style={{ fontSize: 22, marginTop: 14 }}>Acerca el teléfono</p>
              <p className="mo" style={{ fontSize: 10.5, color: "var(--sub-d)", marginTop: 6 }}>Al anillo bajo la pantalla del tótem · el tótem y tu teléfono muestran la misma ruta</p>
              <button onClick={() => setNfc(false)} className="mo" style={{ marginTop: 14, border: "1px solid #fff", padding: "8px 14px", fontSize: 10.5 }}>Cancelar</button>
            </div>
          ) : !escaneando && (
            <button onClick={() => {
              const hay = "NDEFReader" in window;
              setAviso(hay ? "" : "Este teléfono no lee NFC desde el navegador. Escanea el QR del tótem.");
              setNfc(hay);
            }} className="btn btn-ink" style={{ width: "100%", marginTop: 12 }}><span>Acercar al tótem · NFC</span><span aria-hidden>)))</span></button>
          )}
          {escaneando ? (
            <div style={{ marginTop: 12, position: "relative", aspectRatio: "1", background: "#000" }}>
              <video ref={video} muted playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <button onClick={() => setEscaneando(false)} className="mo" style={{ position: "absolute", bottom: 10, left: 10, background: "#fff", padding: 10, fontSize: 11 }}>Cancelar</button>
            </div>
          ) : (
            <button onClick={() => {
              const hay = "BarcodeDetector" in window;
              setAviso(hay ? "" : "Este navegador no lee QR con la cámara. Elige el tótem en la lista.");
              setEscaneando(hay);
            }} className="btn btn-line" style={{ width: "100%", marginTop: 10 }}><span>Escanear el QR del tótem</span><Icon code="OR-12" size={16} /></button>
          )}
          {aviso && <p role="status" className="mo" style={{ fontSize: 11, marginTop: 10 }}>{aviso}</p>}
          <label className="mo mut" style={{ display: "block", fontSize: 10, marginTop: 16 }}>O elige dónde estás
            <select defaultValue="" onChange={(e) => e.target.value && ir({ desde: e.target.value })} style={{ display: "block", width: "100%", marginTop: 6, padding: 10, border: "1px solid var(--ink)", background: "transparent", fontFamily: "Geist", color: "var(--ink)" }}>
              <option value="">Nivel y núcleo</option>
              {TOTEMS.map((t) => <option key={t.id} value={t.id}>{t.lv} · núcleo {t.nucleo === "O" ? "oeste" : "este"}</option>)}
            </select>
          </label>
        </section>
      ) : R?.ok ? (
        <>
          <div style={{ height: 380, marginTop: 16, background: "var(--ink)" }}><Mapa3D ruta={R} totemId={desde} escala={1.6} /></div>
          <div className="mo" style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginTop: 8 }}>
            <span>Desde el tótem {desde} · ruta {R.via}</span><span>{R.min} min · {Math.round(R.metros)} m</span>
          </div>
          <ol style={{ listStyle: "none", marginTop: 12 }}>
            {R.pasos.map((p, i) => (
              <li key={i} style={{ display: "grid", gridTemplateColumns: "30px 1fr", alignItems: "center", borderTop: "1px solid var(--ink)", padding: "10px 0" }}>
                <Icon code={p.ic} size={16} /><span><span style={{ fontSize: 15 }}>{p.t}</span><br /><span className="mo mut" style={{ fontSize: 9.5 }}>{p.d}</span></span>
              </li>
            ))}
          </ol>
          <div style={{ borderTop: "1px solid var(--ink)" }} />
          <label style={{ display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid var(--ink)", padding: "10px 12px", marginTop: 14 }}>
            <span style={{ fontSize: 14 }}>Ruta accesible (ascensor)</span>
            <input type="checkbox" checked={acc} onChange={(e) => ir({ acc: e.target.checked ? "1" : null })} style={{ width: 22, height: 22, accentColor: "#f644b9" }} />
          </label>
          <button onClick={() => ir({ desde: null })} className="btn btn-line" style={{ width: "100%", marginTop: 10 }}><span>Estoy en otro lugar</span><span>↺</span></button>
        </>
      ) : (
        <p style={{ marginTop: 16 }}>No encontramos una ruta a esa sala desde aquí. Pregunta en recepción, PB.</p>
      )}
    </main>
  );
}
