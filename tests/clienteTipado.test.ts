import { afterEach, describe, expect, it, vi } from "vitest";
import { esEquipo, interpretarEquipo } from "../apps/web/lib/respuestaEquipo";
import { equipos } from "../apps/web/lib/clienteNexo";
import { iniciarSesion } from "../apps/web/lib/autenticacion";
import { mensajeDeError } from "../apps/web/lib/errores";
import { ErrorApi } from "../apps/web/lib/http";
import { equipoSchema, leerFormulario } from "../apps/web/lib/formulario";
import { crearCacheCatalogo } from "../apps/web/lib/cacheCatalogo";

afterEach(() => vi.unstubAllGlobals());

const valido = {
  id: 83,
  usuarioId: 8,
  nombre: "Guardia",
  integrantes: [2, 4],
  coste: 70,
  potencia: 150,
  roles: ["Control"],
};

describe("paso 21 · type guard de Equipo", () => {
  it("acepta un equipo válido y lo conserva", () => {
    expect(esEquipo(valido)).toBe(true);
    expect(interpretarEquipo(valido)).toEqual({ ok: true, equipo: valido });
  });
  it.each([
    ["null", null],
    ["vacío", {}],
    ["id 0", { ...valido, id: 0 }],
    ["id texto", { ...valido, id: "83" }],
    ["usuarioId texto", { ...valido, usuarioId: "8" }],
    ["nombre número", { ...valido, nombre: 8 }],
    ["integrantes texto", { ...valido, integrantes: ["2"] }],
    ["coste NaN", { ...valido, coste: Number.NaN }],
    ["potencia negativa", { ...valido, potencia: -1 }],
    ["roles número", { ...valido, roles: [7] }],
  ])("rechaza %s", (_n, dato) => expect(interpretarEquipo(dato)).toEqual({ ok: false, error: "Respuesta inválida" }));
});

describe("paso 21 · cliente tipado", () => {
  it("rechaza una respuesta 201 con forma inválida (distinto de HTTP y red)", async () => {
    vi.stubGlobal("fetch", async () => ({
      ok: true,
      status: 201,
      headers: new Headers(),
      json: async () => ({ id: "83" }),
    }));
    const e = await equipos.crear("t", { nombre: "Guardia", integrantes: [2, 4] }).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(Error);
    expect((e as Error).message).toBe("Respuesta inválida");
    expect((e as { status?: number }).status).toBeUndefined();
  });
  it("muestra la entrada rechazada por la API (400)", async () => {
    vi.stubGlobal("fetch", async () => ({
      ok: false,
      status: 400,
      headers: new Headers(),
      json: async () => ({ error: { codigo: "HTTP_400", mensaje: "Integrantes repetidos" } }),
    }));
    const e = await equipos.crear("t", { nombre: "Guardia", integrantes: [1, 1] }).catch((x: unknown) => x);
    expect(e).toBeInstanceOf(ErrorApi);
    expect(mensajeDeError(e)).toBe("Datos inválidos: Integrantes repetidos");
  });
  it("login con sesión malformada → Respuesta inválida", async () => {
    vi.stubGlobal("fetch", async () => ({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => ({ token: 1 }),
    }));
    await expect(iniciarSesion({ usuario: "abc", clave: "0123456789" })).rejects.toThrow("Respuesta inválida");
  });
});

describe("mensajes por status", () => {
  it.each([
    [401, "sesión"],
    [403, "Acceso denegado"],
    [404, "No encontrado"],
    [429, "Demasiadas peticiones"],
  ])("%i", (status, texto) => expect(mensajeDeError(new ErrorApi("x", status))).toContain(texto));
  it("409 al eliminar un equipo asignado", () =>
    expect(mensajeDeError(new ErrorApi("x", 409), "eliminar-equipo")).toContain("Primero quita sus asignaciones"));
});

describe("paso 20 · formulario con Zod", () => {
  it("recorta el nombre y convierte IDs de FormData", () => {
    const f = new FormData();
    f.set("nombre", " Equipo norte ");
    f.append("integrantes", "2");
    f.append("integrantes", "9");
    const r = leerFormulario(f);
    expect(r.success).toBe(true);
    expect(r.data).toEqual({ nombre: "Equipo norte", integrantes: [2, 9] });
  });
  it.each([
    { nombre: "ab", integrantes: [1, 2] },
    { nombre: "x".repeat(61), integrantes: [1, 2] },
    { nombre: "Alba", integrantes: [1] },
    { nombre: "Alba", integrantes: [1, 2, 3, 4, 5] },
    { nombre: "Alba", integrantes: [1, 1] },
    { nombre: "Alba", integrantes: [0, 2] },
    { nombre: "Alba", integrantes: [1.5, 2] },
  ])("rechaza %j", (datos) => expect(equipoSchema.safeParse(datos).success).toBe(false));
  it("rechaza un ID no numérico", () => {
    const f = new FormData();
    f.set("nombre", "Alba");
    f.append("integrantes", "letra");
    f.append("integrantes", "2");
    expect(leerFormulario(f).success).toBe(false);
  });
});

describe("paso 25 · caché del catálogo", () => {
  it("dos lecturas simultáneas hacen una carga; invalidar recarga", async () => {
    let n = 0;
    const c = crearCacheCatalogo(async () => ({ n: ++n }));
    const [a, b] = await Promise.all([c.obtener(), c.obtener()]);
    expect(a).toEqual({ n: 1 });
    expect(b).toBe(a);
    c.invalidar();
    expect(await c.obtener()).toEqual({ n: 2 });
  });
  it("un error no queda guardado", async () => {
    let fallar = true;
    const c = crearCacheCatalogo(async () => {
      if (fallar) {
        fallar = false;
        throw new Error("red");
      }
      return 7;
    });
    await expect(c.obtener()).rejects.toThrow("red");
    expect(await c.obtener()).toBe(7);
  });
  it("una carga pendiente antigua no pisa la nueva", async () => {
    let resolver: (v: string) => void = () => {};
    let llamadas = 0;
    const c = crearCacheCatalogo(() =>
      ++llamadas === 1 ? new Promise<string>((r) => (resolver = r)) : Promise.resolve("nuevo"),
    );
    const viejo = c.obtener();
    c.invalidar();
    expect(await c.obtener()).toBe("nuevo");
    resolver("viejo");
    await viejo;
    expect(await c.obtener()).toBe("nuevo");
  });
});
