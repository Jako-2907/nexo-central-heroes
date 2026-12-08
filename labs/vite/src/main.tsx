import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App";
// Paso 33: el laboratorio usa el mismo sistema de tokens que la app Next.js.
import "../../../packages/estilos/primitivos.css";
import "../../../packages/estilos/escalas.css";
import "../../../packages/estilos/semanticos.css";
import "../../../packages/estilos/base.css";
import "./style.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
