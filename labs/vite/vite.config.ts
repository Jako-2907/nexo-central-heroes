import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const raiz = fileURLToPath(new URL("../..", import.meta.url));

// El laboratorio vive en labs/vite, pero lee el .env de la raíz y comparte
// packages/dominio y packages/estilos con la app Next.js mediante alias.
export default defineConfig({
  root: "labs/vite",
  envDir: "../..",
  plugins: [react()],
  resolve: {
    alias: {
      "@dominio": `${raiz}packages/dominio`,
      "@estilos": `${raiz}packages/estilos`,
    },
  },
  build: { outDir: "../../dist", emptyOutDir: true },
});
