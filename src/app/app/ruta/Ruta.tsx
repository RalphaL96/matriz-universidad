"use client";
// La ruta en el teléfono: el alumno escanea el QR del tótem más cercano (así la app sabe dónde está)
// y ve el mismo mapa 3D que la pantalla, con los pisos de más quitados.
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Mapa3D from "@/components/Mapa3D";
import Icon from "@/components/Icon";
import { ALUMNA } from "@/lib/store";
import { APP, sonar } from "@/lib/sonar";
import { ALUMNOS, COLOR, SALAS, TOTEMS, ORDEN, ruta as calcular, sala } from "@/lib/mapa";

type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };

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

  // escáner del QR del tótem con la cámara (BarcodeDetector, donde exista)
  const [escaneando, setEscaneando] = useState(false);
  const [aviso, setAviso] = useState("");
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
        const m = r.map((x) => x.rawValue.match(/desde=([A-Z0-9]+-[OE])/)).find(Boolean);
        if (m) { setEscaneando(false); sonar(APP.carnetSi); ir({ desde: m[1] }); break; }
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
          <p style={{ fontSize: 15, lineHeight: 1.45 }}>Escanea el QR del tótem más cercano. Hay uno junto a cada puerta de núcleo, en todos los niveles.</p>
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
            }} className="btn btn-ink" style={{ width: "100%", marginTop: 12 }}><span>Escanear el QR del tótem</span><Icon code="OR-14" size={16} color="#fff" /></button>
          )}
          {aviso && <p role="status" className="mo" style={{ fontSize: 11, marginTop: 10 }}>{aviso}</p>}
          <label className="mo mut" style={{ display: "block", fontSize: 10, marginTop: 16 }}>O elige dónde estás
            <select defaultValue="" onChange={(e) => { if (e.target.value) { sonar(APP.carnetSi); ir({ desde: e.target.value }); } }} style={{ display: "block", width: "100%", marginTop: 6, padding: 10, border: "1px solid var(--ink)", background: "transparent", fontFamily: "Geist", color: "var(--ink)" }}>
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
