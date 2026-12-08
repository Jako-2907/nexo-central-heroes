import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { DM_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";
import "./app.css";
import { Cabecera } from "../components/Cabecera";
import { Proveedores } from "../components/Proveedores";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--fuente-dm-sans",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--fuente-space-grotesk",
});

export const metadata: Metadata = {
  title: { default: "NEXO · Central de héroes", template: "%s · NEXO" },
  description: "Forma tu escuadrón y asígnalo a una misión.",
};

export const viewport: Viewport = { themeColor: "#0c181a" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${dmSans.variable} ${spaceGrotesk.variable}`}>
      <body>
        <a href="#contenido" className="saltar">
          Saltar al contenido
        </a>
        <Proveedores>
          <Cabecera />
          <div id="contenido">{children}</div>
        </Proveedores>
        <footer className="pie-app">
          NEXO · Reto 04 · Frontend Universidad de Caldas. Personajes y arte: recursos educativos de la API docente.
        </footer>
      </body>
    </html>
  );
}
