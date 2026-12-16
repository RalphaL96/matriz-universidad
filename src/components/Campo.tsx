// Campo de formulario con etiqueta visible y error que no culpa (mismo patrón que Postular).
export const campo = (dark: boolean): React.CSSProperties => ({ width: "100%", padding: "14px 12px", background: "transparent", border: `1px solid ${dark ? "rgba(255,255,255,.5)" : "var(--ink)"}`, color: "inherit", fontSize: 16, fontFamily: "Geist" });

export default function Campo({ label, id, error, children }: { label: string; id: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mo mut" style={{ display: "block", marginBottom: 8 }}>{label}</label>
      {children}
      {error && <p id={`${id}-e`} style={{ color: "var(--mat)", fontSize: 14, marginTop: 6 }}>{error}</p>}
    </div>
  );
}
