import Link from "next/link";
import { notFound } from "next/navigation";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Llegar from "@/components/Llegar";
import Momento from "@/components/Momento";
import Siguiente from "@/components/Siguiente";
import Tecnica from "@/components/Tecnica";
import Reservar from "./Reservar";
import { EVENTOS, evento, fac } from "@/lib/data";

// Ficha de evento (S12): fecha, sala y cupo, reserva con QR y el bloque Llegar en la misma página.
export function generateStaticParams() { return EVENTOS.map((e) => ({ evento: e.slug })); }
export async function generateMetadata({ params }: PageProps<"/agenda/[evento]">) {
  const e = evento((await params).evento); return { title: e?.titulo ?? "Evento", description: e?.resumen };
}

export default async function EventoPage({ params }: PageProps<"/agenda/[evento]">) {
  const e = evento((await params).evento);
  if (!e) notFound();
  const f = fac(e.fac)!;
  return (
    <>
      <Nav dark />
      <main id="main">
        <section className="dark wrap" style={{ paddingTop: 40, paddingBottom: 56 }}>
          <p className="mo mut"><Link href="/agenda">Agenda</Link> / {e.tipo}</p>
          <Momento id="evento-portada" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 40, marginTop: 16, alignItems: "end" }}>
            <div>
              <p style={{ display: "flex", alignItems: "baseline", gap: 10 }}><span className="sa" style={{ fontSize: "clamp(80px, 10vw, 140px)", color: f.color }}>{e.dia}</span><span className="mo">{e.mes} · {e.hora}</span></p>
              <h1 className="sa" style={{ fontSize: "clamp(40px, 5vw, 72px)", marginTop: 8 }}>{e.titulo}</h1>
              <p className="lead" style={{ marginTop: 16, maxWidth: 560 }}>{e.resumen}</p>
            </div>
            <Tecnica tec={f.tec} color={f.color} cols={12} rows={6} seed={e.dia.charCodeAt(0)} style={{ width: "100%", aspectRatio: "2/1" }} />
          </Momento>
          <dl className="mo" style={{ marginTop: 36, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
            {[["Fecha", e.fecha], ["Hora", e.hora], ["Sala", e.lugar], ["Cupo", `${e.libres} de ${e.cupo} libres`], ["Facultad", f.nombre]].map(([k, v]) => <div key={k} style={{ borderTop: "1px solid rgba(255,255,255,.35)", paddingTop: 10 }}><dt className="mut">{k}</dt><dd style={{ marginTop: 6 }}>{v}</dd></div>)}
          </dl>
        </section>
        <section className="wrap cols2" style={{ paddingTop: 56, paddingBottom: 56 }}>
          <div id="reservar">
            <h2 className="sa" style={{ fontSize: "clamp(36px, 10vw, 56px)" }}>Reservar entrada</h2>
            <p className="lead" style={{ marginTop: 12 }}>Gratis. Muestra el QR en la entrada de la sala; es el mismo lector de los carnets.</p>
            <Momento id="evento-entrada"><Reservar slug={e.slug} titulo={e.titulo} cuando={`${e.fecha} · ${e.hora}`} sala={e.lugar} libres={e.libres} color={f.color} /></Momento>
          </div>
          <Llegar destino={e.lugar} />
        </section>
        <Siguiente pasos={[{ t: "Reservar entrada", h: "#reservar" }, { t: `Conocer ${f.nombre}`, h: `/facultades/${f.id}` }]} />
      </main>
      <Footer />
    </>
  );
}
