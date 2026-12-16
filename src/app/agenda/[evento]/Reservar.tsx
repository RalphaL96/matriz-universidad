"use client";
import { useState } from "react";
import QRCode from "qrcode";
import Campo, { campo } from "@/components/Campo";
import { folio as mk, guardar } from "@/components/Confirmacion";

export default function Reservar({ slug, titulo, cuando, sala, libres, color }: { slug: string; titulo: string; cuando: string; sala: string; libres: number; color: string }) {
  const [v, setV] = useState({ nombre: "", correo: "", entradas: "1" });
  const [err, setErr] = useState(""); const [qr, setQr] = useState(""); const [f, setF] = useState("");
  const st = campo(false);
  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (v.nombre.trim().length < 3) return setErr("Escribe el nombre para la entrada.");
    if (!/^\S+@\S+\.\S+$/.test(v.correo)) return setErr("Revisa el correo: falta la arroba o el dominio.");
    const n = mk("ENT"); guardar("um-entradas", { ...v, evento: slug, folio: n });
    setQr(await QRCode.toDataURL(`UM|ENT|${n}|${slug}|${v.entradas}`, { margin: 1, width: 360, color: { dark: "#0e0e13", light: "#ffffff" } })); setF(n);
  };
  if (f) return (
    <div role="status" className="dark" style={{ marginTop: 24, padding: 20, display: "grid", gridTemplateColumns: "140px 1fr", gap: 20, alignItems: "center", maxWidth: 560 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={qr} alt={`Código QR de la entrada ${f}`} width={140} height={140} />
      <div>
        <p className="mo" style={{ color }}>Entrada · {f}</p>
        <p className="sc" style={{ fontSize: 24, marginTop: 6 }}>{titulo}</p>
        <p className="mo mut" style={{ marginTop: 6, fontSize: 11 }}>{cuando} · {sala} · {v.entradas} {v.entradas === "1" ? "entrada" : "entradas"}</p>
        <p style={{ fontSize: 14, marginTop: 10, color: "var(--sub-d)" }}>Te la enviamos a {v.correo}. Prototipo: el correo no se envía.</p>
      </div>
    </div>
  );
  return (
    <form onSubmit={enviar} noValidate style={{ marginTop: 24 }}>
      <div className="field-row">
        <Campo label="Nombre" id="ent-nombre"><input id="ent-nombre" style={st} value={v.nombre} onChange={(e) => setV({ ...v, nombre: e.target.value })} autoComplete="name" /></Campo>
        <Campo label="Correo" id="ent-correo"><input id="ent-correo" type="email" style={st} value={v.correo} onChange={(e) => setV({ ...v, correo: e.target.value })} autoComplete="email" /></Campo>
        <Campo label="Entradas" id="ent-n"><select id="ent-n" style={st} value={v.entradas} onChange={(e) => setV({ ...v, entradas: e.target.value })}>{["1", "2", "3", "4"].filter((n) => +n <= libres).map((n) => <option key={n}>{n}</option>)}</select></Campo>
      </div>
      {err && <p role="alert" style={{ color: "var(--mat)", fontSize: 14, marginTop: 10 }}>{err}</p>}
      <button type="submit" className="btn" style={{ background: color, color: "var(--ink)", marginTop: 20 }}><span>Reservar</span><span>→</span></button>
    </form>
  );
}
