"use client";
// Pantalla del tótem de ruta (1080 × 1920, vertical). El alumno acerca su carnet o su teléfono (NFC) al anillo bajo la pantalla:
// el tótem busca su próxima clase y dibuja la ruta en 3D, sin los pisos que no hacen falta.
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import UM from "@/components/UM";
import Icon from "@/components/Icon";
import Mapa3D from "@/components/Mapa3D";
import { ALUMNOS, COLOR, FACN, TOTEMS, nivel, ruta as calcular, sala, totem, type Alumno } from "@/lib/mapa";

const ESPERA = 45; // s que la ruta queda en pantalla antes de volver al reposo
const DESTINOS = ["PB-01", "S1-04", "PB-03", "PB-12", "PB-04"];

export default function Totem({ id, captura = false, inicial, congelar }: { id: string; captura?: boolean; inicial?: { alumno?: string; a?: string }; congelar?: number }) {
  const T = totem(id);
  const L = nivel(T.lv);
  const [al, setAl] = useState<Alumno | null>(inicial?.alumno ? ALUMNOS.find((a) => a.id === inicial.alumno) ?? null : null);
  const [dest, setDest] = useState<string | null>(inicial?.a ?? (al ? al.sala : null));
  const [acc, setAcc] = useState(!!al?.accesible);
  const [resta, setResta] = useState(ESPERA);
  const [qr, setQr] = useState("");
  const R = useMemo(() => (dest ? calcular(T.id, dest, acc) : null), [T.id, dest, acc]);
  const S = dest ? sala(dest) : undefined;
  const fc = L.fac ? COLOR[L.fac] : "#ffffff";

  const leer = (a: Alumno) => { setAl(a); setDest(a.sala); setAcc(!!a.accesible); setResta(ESPERA); };
  const reposo = () => { setAl(null); setDest(null); setAcc(false); };

  // lectura del carnet: en el prototipo llega desde la app abierta en este navegador (BroadcastChannel)
  useEffect(() => {
    if (captura) return;
    const bc = new BroadcastChannel("um-totem");
    bc.onmessage = (e) => { const a = ALUMNOS.find((x) => x.id === e.data?.alumno); if (a && (!e.data.totem || e.data.totem === T.id)) leer(a); };
    return () => bc.close();
  }, [T.id, captura]);
  // la ruta se borra sola: el nombre del alumno no se queda en una pantalla pública
  useEffect(() => {
    if (!dest || captura) return;
    const i = setInterval(() => setResta((r) => { if (r <= 1) { reposo(); return ESPERA; } return r - 1; }), 1000);
    return () => clearInterval(i);
  }, [dest, captura]);
  useEffect(() => {
    const base = typeof window !== "undefined" ? window.location.origin : "https://matriz-universidad.vercel.app";
    const url = `${base}/app/ruta?desde=${T.id}${dest ? `&a=${dest}` : ""}${acc ? "&acc=1" : ""}`;
    QRCode.toDataURL(url, { margin: 1, width: 360, color: { dark: "#0e0e13", light: "#ffffff" } }).then(setQr);
  }, [T.id, dest, acc]);

  const nombre = al ? `${al.nombre.split(" ")[0]} ${al.nombre.split(" ")[1][0]}.` : "";
  const sf = S?.f ?? null;
  return (
    <div className="dark" style={{ width: 1080, height: 1920, position: "relative", overflow: "hidden", fontFamily: "Geist" }}>
      {/* cabecera: el nivel en que estás */}
      <header style={{ height: 250, display: "grid", gridTemplateColumns: "auto 1fr auto", alignItems: "center", gap: 36, padding: "0 56px", borderBottom: "1px solid #ffffff2a" }}>
        <div className="sa" style={{ fontSize: 170, lineHeight: 0.8, color: "#fff" }}>{T.lv}</div>
        <div>
          <p className="sc" style={{ fontSize: 50, color: fc }}>{L.fac ? `${FACN[L.fac]} · ${L.t}` : L.t}</p>
          <p className="mo" style={{ fontSize: 21, color: "#9a968f", marginTop: 12 }}>Núcleo {T.nucleo === "O" ? "oeste" : "este"} · tótem {T.id}</p>
        </div>
        <UM color="#fff" width={150} />
      </header>
      <div style={{ display: "flex", height: 14 }}>{(["PIG", "MAT", "LUZ", "OND", "COD"] as const).map((k) => <span key={k} style={{ flex: 1, background: COLOR[k], opacity: L.fac && L.fac !== k ? 0.22 : 1 }} />)}</div>

      {/* mapa 3D */}
      <div style={{ position: "absolute", top: 264, left: 0, width: 1080, height: 900 }}>
        <Mapa3D ruta={R} totemId={T.id} escala={1.35} fijo={captura && congelar == null} congelar={congelar} />
        {R?.ok && (
          <div className="mo" style={{ position: "absolute", left: 56, bottom: 28, fontSize: 20, color: "#cfcbc4", lineHeight: 1.6 }}>
            Se ocultan los pisos sobre {R.tope}<br />Ruta {R.via}{acc ? " · accesible" : ""}
          </div>
        )}
        {!R && (
          <div className="mo" style={{ position: "absolute", left: 56, bottom: 28, fontSize: 20, color: "#cfcbc4" }}>Edificio completo · {TOTEMS.length / 2} niveles</div>
        )}
      </div>

      {/* panel inferior */}
      <section style={{ position: "absolute", top: 1164, left: 0, right: 0, bottom: 0, background: "#fff", color: "#0e0e13", padding: "44px 56px 0" }}>
        {R?.ok && S ? (
          <>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <p className="sc" style={{ fontSize: 58 }}>{al ? `Hola, ${nombre}` : S.nombre}</p>
              <p className="mo" style={{ fontSize: 20, color: "#6f6b65" }}>{al ? `${al.hora} · prof. ${al.prof}` : S.c}</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 44, marginTop: 26 }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 0", borderTop: "2px solid #0e0e13" }}>
                  <span style={{ width: 22, height: 22, background: sf ? COLOR[sf] : "#0e0e13", flex: "none" }} />
                  <span style={{ fontSize: 30, fontWeight: 600 }}>{al ? al.clase : S.nombre}</span>
                  <span className="mo" style={{ marginLeft: "auto", fontSize: 22 }}>{S.c}</span>
                </div>
                {R.pasos.map((p, i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "56px 1fr", alignItems: "center", borderTop: "1px solid #0e0e1333", padding: "15px 0" }}>
                    <span className="mo" style={{ fontSize: 22 }}>{i + 1}</span>
                    <span><span style={{ fontSize: 28, fontWeight: 600 }}>{p.t}</span><br /><span className="mo" style={{ fontSize: 18, color: "#6f6b65" }}>{p.d}</span></span>
                  </div>
                ))}
              </div>
              <div>
                <div className="sa" style={{ fontSize: 120, lineHeight: 0.85 }}>{R.min}<span className="mo" style={{ fontSize: 26, marginLeft: 10 }}>min</span></div>
                <p className="mo" style={{ fontSize: 19, color: "#6f6b65", marginTop: 10 }}>{Math.round(R.metros)} m a pie</p>
                {qr && <img src={qr} alt="QR para llevar la ruta en el teléfono" style={{ width: 200, height: 200, marginTop: 22 }} />}
                <p className="mo" style={{ fontSize: 16, marginTop: 8, lineHeight: 1.4 }}>Lleva esta ruta<br />en tu teléfono</p>
              </div>
            </div>
            <div style={{ position: "absolute", left: 56, right: 56, bottom: 92, display: "flex", gap: 14 }}>
              <button onClick={() => setAcc(!acc)} className="mo" aria-pressed={acc} style={{ flex: 1, border: "2px solid #0e0e13", padding: "18px 0", fontSize: 20, background: acc ? "#0e0e13" : "transparent", color: acc ? "#fff" : "#0e0e13" }}>Ruta accesible {acc ? "· sí" : "· no"}</button>
              <button onClick={reposo} className="mo" style={{ flex: 1, border: "2px solid #0e0e13", padding: "18px 0", fontSize: 20 }}>Listo, borrar</button>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, height: 6, background: "#e3dfd8" }}>
              <div style={{ width: `${(resta / ESPERA) * 100}%`, height: "100%", background: sf ? COLOR[sf] : "#0e0e13", transition: "width 1s linear" }} />
            </div>
          </>
        ) : (
          <>
            <p className="sc" style={{ fontSize: 76, maxWidth: 760 }}>Acerca tu carnet o tu teléfono al anillo</p>
            <p style={{ fontSize: 28, marginTop: 16, color: "#3d3b37", maxWidth: 640 }}>Te mostramos el camino a tu próxima clase desde aquí.</p>
            <p className="mo" style={{ fontSize: 19, color: "#6f6b65", marginTop: 34 }}>Visitas · toca un destino</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12, maxWidth: 700 }}>
              {DESTINOS.map((c) => { const s = sala(c)!; return (
                <button key={c} onClick={() => { setAl(null); setDest(c); setResta(ESPERA); }} className="mo" style={{ border: "2px solid #0e0e13", padding: "14px 18px", fontSize: 19 }}>{s.nombre.split(" ")[0] === "Recepción" ? "Recepción" : s.nombre}</button>
              ); })}
            </div>
            <div style={{ position: "absolute", right: 56, top: 48, textAlign: "right" }}>
              {qr && <img src={qr} alt="QR para abrir el mapa en el teléfono" style={{ width: 210, height: 210, marginLeft: "auto" }} />}
              <p className="mo" style={{ fontSize: 16, marginTop: 8, lineHeight: 1.4 }}>Abre el mapa<br />en tu teléfono</p>
            </div>
          </>
        )}
        {/* el lector está físicamente bajo la pantalla */}
        <div className="mo" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 70, background: "#0e0e13", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 18, fontSize: 21 }}>
          <Icon code="OR-03" size={22} color="#fff" /> Anillo NFC <Icon code="OR-03" size={22} color="#fff" />
        </div>
      </section>
    </div>
  );
}
