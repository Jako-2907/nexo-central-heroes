// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EstadoCatalogo } from "../labs/vite/src/EstadoCatalogo";

afterEach(cleanup);

const base = { heroes: [], onReintentar: () => {}, onSeleccionar: () => {} };

describe("EstadoCatalogo (pasos 12 y 14)", () => {
  it("carga accesible con role=status", () => {
    render(<EstadoCatalogo {...base} estado="cargando" />);
    expect(screen.getByRole("status").textContent).toContain("Buscando");
  });

  it("error con role=alert y Reintentar llama al callback", () => {
    const onReintentar = vi.fn();
    render(<EstadoCatalogo {...base} estado="error" error="Servidor ocupado" onReintentar={onReintentar} />);
    expect(screen.getByRole("alert").textContent).toContain("Servidor ocupado");
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onReintentar).toHaveBeenCalledTimes(1);
  });

  it("estado vacío", () => {
    render(<EstadoCatalogo {...base} estado="listo" />);
    expect(screen.getByText("Sin héroes")).toBeTruthy();
  });

  it("un botón por héroe que entrega el id", () => {
    const onSeleccionar = vi.fn();
    const heroes = Object.freeze([
      Object.freeze({ id: 37, nombre: "Raíz" }),
      Object.freeze({ id: 91, nombre: "Lumbre" }),
    ]);
    render(<EstadoCatalogo {...base} estado="listo" heroes={heroes as never} onSeleccionar={onSeleccionar} />);
    fireEvent.click(screen.getByRole("button", { name: "Lumbre" }));
    expect(onSeleccionar).toHaveBeenCalledWith(91);
  });
});
