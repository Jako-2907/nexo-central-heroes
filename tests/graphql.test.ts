import { afterEach, describe, expect, it, vi } from "vitest";
import { asignarEquipo, consultarMision } from "../apps/web/lib/consultas";

afterEach(() => vi.unstubAllGlobals());

const respuesta = (json: unknown, status = 200) => ({ ok: status < 400, status, json: async () => json });

describe("paso 22 · GraphQL", () => {
  it("consulta la misión con variables y devuelve data.mision", async () => {
    const mision = {
      nombre: "Apagón en el puerto",
      lugar: { nombre: "Puerto Cristal" },
      heroes: [{ id: 1, nombre: "Voltaria", rol: "Vanguardia" }],
    };
    let cuerpo: { query: string; variables: unknown } | undefined;
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      expect(new URL(url).pathname).toBe("/api/nexo/v2/graphql");
      expect(init.method).toBe("POST");
      cuerpo = JSON.parse(String(init.body));
      return respuesta({ data: { mision } });
    });
    expect(await consultarMision(2)).toEqual(mision);
    expect(cuerpo?.variables).toEqual({ id: 2 });
    expect(cuerpo?.query).toMatch(/query Mision\(\$id: Int!\)/);
  });

  it("la mutación envía input y Bearer token", async () => {
    vi.stubGlobal("fetch", async (_u: string, init: RequestInit) => {
      expect(new Headers(init.headers).get("Authorization")).toBe("Bearer token-prueba");
      expect(JSON.parse(String(init.body)).variables).toEqual({ input: { equipoId: 71, misionId: 2 } });
      return respuesta({ data: { asignarEquipo: { id: 83, equipoId: 71, misionId: 2 } } });
    });
    expect(await asignarEquipo("token-prueba", { equipoId: 71, misionId: 2 })).toEqual({
      id: 83,
      equipoId: 71,
      misionId: 2,
    });
  });

  it("HTTP 200 con errors no es éxito y conserva status de extensions", async () => {
    vi.stubGlobal("fetch", async () =>
      respuesta({
        data: { mision: null },
        errors: [{ message: "Misión inexistente", extensions: { status: 404, code: "HTTP_404" } }],
      }),
    );
    await expect(consultarMision(999)).rejects.toMatchObject({ message: "Misión inexistente", status: 404 });
  });

  it("errors sin extensions también rechaza con su mensaje", async () => {
    vi.stubGlobal("fetch", async () => respuesta({ errors: [{ message: "Sin permiso" }] }));
    await expect(asignarEquipo("t", { equipoId: 1, misionId: 1 })).rejects.toThrow("Sin permiso");
  });

  it("rechaza HTTP fallido y red", async () => {
    vi.stubGlobal("fetch", async () => respuesta({}, 503));
    await expect(consultarMision(1)).rejects.toMatchObject({ status: 503 });
    vi.stubGlobal("fetch", async () => {
      throw new Error("red");
    });
    await expect(consultarMision(1)).rejects.toThrow();
  });
});
