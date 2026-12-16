import { MOMENTOS, type MomentoId } from "@/lib/momentos";

// Punto de anclaje para un momento de diseño. Lo de adentro es la versión estática de hoy:
// se queda como respaldo con movimiento reducido o sin JavaScript. MomentosMotor (en el layout)
// le pone a cada momento --p (0 a 1, cuánto lleva recorrido en pantalla) y data-visible.
// Ver MOMENTOS.md y /momentos.
export default function Momento({
  id, as: Tag = "div", className, style, children, ...rest
}: {
  id: MomentoId; as?: "div" | "section" | "figure" | "header" | "aside";
  className?: string; style?: React.CSSProperties; children?: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "id">) {
  const m = MOMENTOS[id];
  return (
    <Tag data-momento={id} data-momento-tipo={m.tipo} className={`momento${className ? ` ${className}` : ""}`} style={style} {...rest}>
      {children}
    </Tag>
  );
}
