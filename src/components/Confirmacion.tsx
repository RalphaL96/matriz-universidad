// Toda acción termina en confirmación: folio o QR y un aviso por correo (principio 5).
export default function Confirmacion({ folio, titulo, children, color }: { folio: string; titulo: string; children?: React.ReactNode; color?: string }) {
  return (
    <div role="status" style={{ marginTop: 24, border: "1px solid currentColor", padding: "20px 22px", maxWidth: 680 }}>
      <p className="mo" style={{ color }}>{titulo} · {folio}</p>
      <div className="lead" style={{ marginTop: 10 }}>{children}</div>
      <p className="mo mut" style={{ marginTop: 14, fontSize: 10.5 }}>Prototipo de tesis: se guarda solo en este navegador y el correo no se envía</p>
    </div>
  );
}

export const folio = (pre: string) => `${pre}-${String(Math.floor(1000 + Math.random() * 9000))}`;

export function guardar(key: string, item: unknown) {
  try { const prev = JSON.parse(localStorage.getItem(key) ?? "[]"); localStorage.setItem(key, JSON.stringify([...prev, item])); } catch {}
}
