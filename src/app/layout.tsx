import type { Metadata, Viewport } from "next";
import "./globals.css";
import MomentosMotor from "@/components/MomentosMotor";

export const metadata: Metadata = {
  title: { default: "Universidad Matriz", template: "%s · Universidad Matriz" },
  description: "Universidad de artes aplicadas en Caracas. Cinco facultades, un edificio y un mismo método: matriz, prueba y tiraje.",
  applicationName: "MATRIZ",
  appleWebApp: { capable: true, title: "MATRIZ", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
};

export const viewport: Viewport = { themeColor: "#0e0e13" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>{children}<MomentosMotor /></body>
    </html>
  );
}
