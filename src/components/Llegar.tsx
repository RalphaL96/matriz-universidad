import Icon from "./Icon";

// Bloque «Llegar» que viaja: Edificio, Evento, Familias y la visita guiada lo muestran
// en su propia página, sin mandar a /edificio#llegar (hallazgo 7).
const MODOS: [string, string, string][] = [
  ["CI-13", "Metro", "Bajas del andén y subes directo al nivel −1, sin salir a la calle."],
  ["CI-11", "Autobús", "Bahía techada en la fachada norte, a 4 minutos del Ágora."],
  ["CI-08", "Carro", "Estacionamiento subterráneo con rampa y pasarela al Ágora."],
  ["CI-10", "Bicicleta", "Estacionamiento cubierto en el nivel −2."],
  ["CI-12", "Cola entre alumnos", "Desde la app MATRIZ, por rutas y horarios."],
];
export default function Llegar({ titulo = "Llegar", destino, compacto = false, id = "llegar" }: { titulo?: string; destino?: string; compacto?: boolean; id?: string }) {
  const modos = compacto ? MODOS.slice(0, 3) : MODOS;
  return (
    <div id={id}>
      <h2 className="sc" style={{ fontSize: 36, marginBottom: 8 }}>{titulo}</h2>
      {destino && <p className="mo mut" style={{ marginBottom: 16 }}>Destino · {destino}</p>}
      {modos.map(([c, a, b]) => (
        <div key={a} style={{ display: "grid", gridTemplateColumns: "32px 1fr", gap: 14, borderTop: "1px solid currentColor", padding: "14px 0" }}>
          <Icon code={c} size={24} /><div><p className="sc" style={{ fontSize: 24 }}>{a}</p><p className="lead" style={{ fontSize: 15, marginTop: 4 }}>{b}</p></div>
        </div>
      ))}
      <p className="mo mut" style={{ borderTop: "1px solid currentColor", paddingTop: 12, fontSize: 11 }}>Universidad Matriz · Caracas · 10.50° N 66.91° O</p>
    </div>
  );
}
