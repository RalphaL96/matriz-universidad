"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { OBRAS, fac } from "@/lib/data";
import { useLocal, type PruebaLocal } from "@/lib/store";
import { APP, entrega, sonar } from "@/lib/sonar";

const O = OBRAS[0];
const F = fac(O.facultad)!;

async function reducir(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise((r, e) => { img.onload = r; img.onerror = e; img.src = url; });
  const k = Math.min(1, 600 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return c.toDataURL("image/jpeg", 0.75);
}

export default function Obra() {
  const [extra, setExtra] = useLocal<PruebaLocal[]>("um-pruebas", []);
  const [tiraje, setTiraje] = useLocal<boolean>("um-tiraje", false);
  const [abierta, setAbierta] = useState<number | null>(14);
  const [nueva, setNueva] = useState(false);
  const [foto, setFoto] = useState<string | undefined>();
  const [nota, setNota] = useState("");
  const [err, setErr] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const todas = [...O.pruebas, ...extra];
  const p = todas.find((x) => x.n === abierta);

  const guardar = () => {
    if (!foto && !nota.trim()) return setErr("Agrega una foto o una nota para guardar la prueba.");
    const n = todas.length + 1;
    const fecha = new Date().toLocaleDateString("es-VE", { day: "2-digit", month: "short" });
    try { setExtra([...extra, { n, fecha, img: foto, nota: nota.trim() || undefined }]); }
    catch { return setErr("No hay espacio para la foto en este teléfono. Prueba con una más pequeña."); }
    setNueva(false); setFoto(undefined); setNota(""); setErr(""); setAbierta(n); sonar(APP.aviso);
  };

  return (
    <main className="dark" style={{ padding: "52px 20px 24px", minHeight: "100dvh" }}>
      <p className="mo mut" style={{ fontSize: 10.5 }}>Obra · proyecto de grado</p>
      <h1 className="sa" style={{ fontSize: 32, marginTop: 10 }}>{O.titulo}</h1>
      <div className="mo" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 4, marginTop: 18, fontSize: 10 }}>
        <span style={{ borderTop: "3px solid #fff", paddingTop: 6 }}>Matriz ✓</span>
        <span style={{ borderTop: `3px solid ${tiraje ? "#fff" : F.color}`, paddingTop: 6, color: tiraje ? "#fff" : F.color }}>Prueba {todas.length}{tiraje ? " ✓" : ""}</span>
        <span style={{ borderTop: `3px solid ${tiraje ? F.color : "#3a3a42"}`, paddingTop: 6, color: tiraje ? F.color : "var(--mut-d)" }}>Tiraje{tiraje ? " ✓" : ""}</span>
      </div>

      <ol style={{ listStyle: "none", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 4, marginTop: 16 }}>
        {todas.map((x) => (
          <li key={x.n}>
            <button onClick={() => setAbierta(x.n)} aria-pressed={abierta === x.n} aria-label={`Prueba ${x.n}, ${x.fecha}`}
              style={{ width: "100%", aspectRatio: "3/4", background: "#1c1c22", position: "relative", outline: abierta === x.n ? `2px solid ${F.color}` : "none", outlineOffset: -2 }}>
              {x.img ? <img src={x.img} alt="" style={{ position: "absolute", inset: 6, width: "calc(100% - 12px)", height: "calc(100% - 12px)", objectFit: "contain" }} /> : <span className="mo" style={{ fontSize: 9, padding: 6, display: "block", textAlign: "left" }}>nota</span>}
              <span className="mo" style={{ position: "absolute", left: 4, bottom: 2, fontSize: 8.5 }}>P{String(x.n).padStart(2, "0")}</span>
            </button>
          </li>
        ))}
      </ol>

      {p && !nueva && (
        <div style={{ border: `1px solid ${F.color}`, padding: 12, marginTop: 14 }}>
          <p className="mo" style={{ fontSize: 9.5, color: F.color }}>P{String(p.n).padStart(2, "0")} · {p.fecha}{"critica" in p && p.critica ? " · prof. C. Ledezma" : ""}</p>
          <p style={{ fontSize: 13.5, marginTop: 6, lineHeight: 1.4 }}>{String(("critica" in p && p.critica) || ("nota" in p && p.nota) || "Sin crítica todavía. Tu tutora la verá en su app.")}</p>
        </div>
      )}

      {nueva ? (
        <section aria-label="Nueva prueba" style={{ border: "1px solid #fff", padding: 14, marginTop: 14 }}>
          <p className="sc" style={{ fontSize: 22 }}>Prueba {todas.length + 1}</p>
          <input ref={input} type="file" accept="image/*" capture="environment" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setFoto(await reducir(f)); }} />
          <button className="btn btn-line" style={{ width: "100%", marginTop: 10 }} onClick={() => input.current?.click()}><span>{foto ? "Cambiar foto" : "Tomar o elegir foto"}</span><span>+</span></button>
          {foto && <img src={foto} alt="Vista previa de la prueba" style={{ marginTop: 10, maxHeight: 180, objectFit: "contain" }} />}
          <label htmlFor="nota" className="mo mut" style={{ display: "block", fontSize: 10, marginTop: 12 }}>Nota</label>
          <textarea id="nota" value={nota} onChange={(e) => { setNota(e.target.value); setErr(""); }} rows={3} placeholder="Qué cambiaste en esta prueba"
            style={{ width: "100%", marginTop: 6, background: "transparent", color: "#fff", border: "1px solid #ffffff66", padding: 10, fontFamily: "Geist", fontSize: 15 }} />
          {err && <p style={{ color: "#ff8fd3", fontSize: 13, marginTop: 6 }}>{err}</p>}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 10 }}>
            <button className="btn btn-line" onClick={() => { setNueva(false); setErr(""); }}>Cancelar</button>
            <button className="btn" style={{ background: F.color, color: "var(--ink)" }} onClick={guardar}>Guardar →</button>
          </div>
        </section>
      ) : (
        <div className="mo" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 14 }}>
          <button onClick={() => setNueva(true)} style={{ border: "1px solid #fff", padding: "14px 10px", fontSize: 11, textAlign: "left" }} disabled={tiraje}>+ Nueva prueba</button>
          <button onClick={() => { setTiraje(!tiraje); if (!tiraje) sonar(entrega(F.id)); }} style={{ background: tiraje ? "transparent" : F.color, color: tiraje ? "#fff" : "var(--ink)", border: tiraje ? "1px solid #fff" : 0, padding: "14px 10px", fontSize: 11, textAlign: "left" }}>{tiraje ? "Reabrir pruebas" : "Marcar tiraje →"}</button>
        </div>
      )}

      <div className="mo" style={{ marginTop: 18 }}>
        {[["Publicar en la web", tiraje ? "publicado" : "al marcar el tiraje"], ["Visible para", tiraje ? "todo el público" : "tutora y jurado"], ["Taller", "Serigrafía · PIG-101"]].map(([a, b]) => (
          <div key={a} style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #fff", padding: "11px 0", fontSize: 11 }}><span>{a}</span><span className="mut">{b}</span></div>
        ))}
      </div>
      {tiraje && <Link href={`/obra/${O.slug}`} className="mo" style={{ display: "block", marginTop: 8, color: F.color, fontSize: 11 }}>Ver tu proyecto en la web →</Link>}
    </main>
  );
}
