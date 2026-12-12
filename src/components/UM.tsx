import { UM_PATH } from "@/lib/um";
export default function UM({ color = "currentColor", width = 96, title = "Universidad Matriz" }: { color?: string; width?: number | string; title?: string }) {
  return (
    <svg viewBox="80 80 720 360" width={width} role="img" aria-label={title} style={{ display: "block" }}>
      <path d={UM_PATH} fill={color} fillRule="evenodd" />
    </svg>
  );
}
