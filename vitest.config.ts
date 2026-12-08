import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@dominio": fileURLToPath(new URL("./packages/dominio", import.meta.url)),
      "@estilos": fileURLToPath(new URL("./packages/estilos", import.meta.url)),
    },
  },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    exclude: ["tests/e2e/**", "node_modules/**"],
    environment: "node",
  },
});
