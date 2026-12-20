"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import UM from "@/components/UM";
import Tecnica from "@/components/Tecnica";
import { fac } from "@/lib/data";
import { useLocal, ALUMNA, type Mov } from "@/lib/store";

const F = fac(ALUMNA.facultad)!;
const fmt = (n: number) => `$ ${n.toFixed(2).replace(".", ",")}`;

export default function Carnet() {
  const [qr, setQr] = useState("");
  const [saldo, setSaldo] = useLocal<number>("um-saldo", 12.4);
  const [movs, setMovs] = useLocal<Mov[]>("um-movs", []);
  const [recarga, setRecarga] = useState(false);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    // El QR cambia cada 30 s para que no sirva una captura de pantalla.
    const gen = () => QRCode.toDataURL(`UM|${ALUMNA.id}|${Math.floor(Date.now() / 30000)}`, { margin: 1, width: 360, color: { dark: "#0e0e13", light: "#ffffff" } }).then(setQr);
    gen(); const i = setInterval(gen, 30000); return () => clearInterval(i);
  }, []);
  const mov = (t: string, monto: number) => {
    setSaldo(Math.round((saldo + monto) * 100) / 100);
    setMovs([{ id: crypto.randomUUID(), t, monto, fecha: new Date().toLocaleDateString("es-VE", { day: "2-digit", month: "short" }) }, ...movs].slice(0, 6));
  };
  const imprimir = () => {
    if (saldo < 1.5) return setMsg("No te alcanza el saldo. Recarga con pago móvil.");
    mov("Impresión riso · 30 copias", -1.5); setMsg("Pagaste 30 copias de riso.");
  };
  return (
    <main className="dark" style={{ padding: "52px 20px 24px", minHeight: "100dvh" }}>
      <section aria-label="Carnet digital" style={{ border: "1px solid #3a3a42", position: "relative", overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: 18 }}>
          <UM color="#fff" width={64} />
          <p className="mo mut" style={{ fontSize: 9.5, textAlign: "right" }}>Alumna<br />Válido hasta 03/2028</p>
        </div>
        <div style={{ display: "flex", gap: 14, padding: "0 18px" }}>
          <div style={{ width: 84, height: 104, background: "#2a2a31", display: "flex", alignItems: "center", justifyContent: "center" }}><span className="mo mut" style={{ fontSize: 9 }}>foto</span></div>
          <div>
            <p className="sc" style={{ fontSize: 28 }}>{ALUMNA.nombre.split(" ")[0]}<br />{ALUMNA.nombre.split(" ").slice(1).join(" ")}</p>
            <p className="mo mut" style={{ fontSize: 9.5, marginTop: 8 }}>{ALUMNA.carrera}<br />C.I. {ALUMNA.ci}</p>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 20 }}>
          {qr ? <img src={qr} alt="Código QR del carnet" style={{ width: 180, height: 180 }} /> : <div style={{ width: 180, height: 180, background: "#fff" }} />}
        </div>
        <p className="mo mut" style={{ textAlign: "center", fontSize: 9.5, marginTop: 10 }}>Torniquetes · préstamos · pagos · tótems de ruta · cambia cada 30 s</p>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 12 }}>
          <button className="mo" onClick={() => { const bc = new BroadcastChannel("um-totem"); bc.postMessage({ alumno: ALUMNA.id }); bc.close(); setMsg("Listo: el tótem muestra tu ruta. En el edificio basta con acercar el teléfono o el carnet al anillo del lector."); }} style={{ border: "1px solid #fff", padding: "10px 14px", fontSize: 10.5 }}>Acercar al tótem · demo</button>
        </div>
        <p className="mo" style={{ fontSize: 10, color: F.color, padding: "16px 18px 8px" }}>{F.n} · {F.nombre}</p>
        <Tecnica tec={F.tec} color={F.color} cols={9} rows={2} seed={31} style={{ width: "100%", aspectRatio: "9/2", display: "block" }} />
      </section>

      <section aria-label="Monedero" style={{ marginTop: 18 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end" }}>
          <div><p className="mo mut" style={{ fontSize: 10 }}>Monedero</p><p className="sa" style={{ fontSize: 36, marginTop: 4 }}>{fmt(saldo)}</p></div>
          <button className="mo" onClick={() => setRecarga(!recarga)} aria-expanded={recarga} style={{ background: "#fff", color: "var(--ink)", padding: 12, fontSize: 11 }}>Recargar con pago móvil</button>
        </div>
        {recarga && (
          <div style={{ border: "1px solid #fff", padding: 12, marginTop: 12 }}>
            <p style={{ fontSize: 13.5 }}>Elige un monto. En la versión real, el banco confirma el pago móvil.</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6, marginTop: 10 }}>
              {[5, 10, 20].map((m) => <button key={m} className="mo" onClick={() => { mov("Recarga pago móvil", m); setRecarga(false); setMsg(`Recargaste ${fmt(m)}.`); }} style={{ border: "1px solid #fff", padding: "12px 0" }}>{fmt(m)}</button>)}
            </div>
          </div>
        )}
        <button className="btn btn-line" onClick={imprimir} style={{ width: "100%", marginTop: 12 }}><span>Pagar 30 copias de riso</span><span>{fmt(1.5)}</span></button>
        {msg && <p role="status" className="mo" style={{ fontSize: 11, marginTop: 10, color: F.color }}>{msg}</p>}
        <div className="mo" style={{ marginTop: 14 }}>
          {movs.map((m) => (
            <div key={m.id} style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #ffffff55", padding: "10px 0", fontSize: 10.5 }}>
              <span>{m.fecha} · {m.t}</span><span style={{ color: m.monto > 0 ? F.color : "#fff" }}>{m.monto > 0 ? "+" : "−"}{fmt(Math.abs(m.monto))}</span>
            </div>
          ))}
        </div>
        <p className="mo mut" style={{ fontSize: 9.5, marginTop: 12, display: "flex", justifyContent: "space-between" }}><span>Funciona sin conexión</span><span>Kit Tiraje · retiro 15 jun</span></p>
      </section>
    </main>
  );
}
