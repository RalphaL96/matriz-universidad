import Buscador from "@/components/Buscador";
export const metadata = { title: "Biblioteca" };
export default function BibliotecaApp() {
  return (
    <main style={{ padding: "52px 20px 24px" }}>
      <h1 className="sa" style={{ fontSize: 40 }}>Biblioteca</h1>
      <p className="mo mut" style={{ fontSize: 10.5, marginTop: 8, marginBottom: 18 }}>PB-01 · lunes a sábado, 7:00 a 21:00</p>
      <Buscador compacto />
    </main>
  );
}
