import path from "node:path";
import type { NextConfig } from "next";

// La raíz de nexo-taller está dos niveles arriba. Así Next.js acepta los archivos
// compartidos de packages/dominio y packages/estilos.
const nextConfig: NextConfig = {
  turbopack: { root: path.join(__dirname, "../..") },
  images: {
    // El arte se publica en WebP y se sirve desde public/nexo también en Vercel Services.
    unoptimized: true,
  },
};

export default nextConfig;
