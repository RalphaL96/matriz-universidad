import type { Metadata } from "next";
import Tabs from "./Tabs";
export const metadata: Metadata = { title: "App", robots: { index: false } };
export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <div style={{ minHeight: "100dvh", display: "flex", justifyContent: "center", background: "#1c1c22" }}>
      <div id="app-shell" style={{ width: "100%", maxWidth: 480, minHeight: "100dvh", position: "relative", background: "var(--paper)", paddingBottom: 96 }}>
        {children}
        <Tabs />
      </div>
    </div>
  );
}
