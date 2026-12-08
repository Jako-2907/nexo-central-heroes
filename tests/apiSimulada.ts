import { expect, vi } from "vitest";

// Simula la API docente con un fetch falso, igual que el comprobador del taller:
// verifica URL, verbo, token y cuerpo; luego prueba 400–409 y fallo de red.
const BASE = "https://frontend-ucaldas-yanethm.fly.dev";

export async function apiCaso<A extends unknown[]>(
  fn: (...args: A) => Promise<unknown>,
  args: A,
  metodo: string,
  ruta: string,
  token: string | undefined,
  cuerpo: unknown,
  respuesta: unknown,
  extra?: { cache?: string },
) {
  let llamadas = 0;
  vi.stubGlobal("fetch", async (url: string | URL, init?: RequestInit) => {
    llamadas++;
    const u = new URL(String(url), BASE);
    expect(u.pathname + u.search).toBe("/api/nexo/v2" + ruta);
    expect((init?.method ?? "GET").toUpperCase()).toBe(metodo);
    const headers = new Headers(init?.headers);
    if (token) expect(headers.get("Authorization")).toBe(`Bearer ${token}`);
    if (cuerpo !== undefined) {
      expect(headers.get("Content-Type")).toContain("application/json");
      expect(JSON.parse(String(init?.body))).toEqual(cuerpo);
    } else expect(init?.body ?? undefined).toBeUndefined();
    if (extra?.cache) expect(init?.cache).toBe(extra.cache);
    return {
      ok: true,
      status: respuesta === undefined ? 204 : metodo === "POST" ? 201 : 200,
      headers: new Headers(),
      json: async () => {
        if (respuesta === undefined) throw new Error("Una respuesta 204 no tiene JSON.");
        return structuredClone(respuesta);
      },
    };
  });
  expect(await fn(...structuredClone(args))).toEqual(respuesta);
  expect(llamadas).toBe(1);

  for (const status of [400, 401, 403, 404, 409]) {
    vi.stubGlobal("fetch", async () => ({
      ok: false,
      status,
      headers: new Headers(),
      json: async () => ({ error: { codigo: `HTTP_${status}`, mensaje: "Rechazo de prueba" } }),
    }));
    const error = await fn(...structuredClone(args)).then(
      () => null,
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(Error);
    expect((error as { status?: number }).status).toBe(status);
    if (!extra?.cache) expect((error as Error).message).toContain("Rechazo de prueba");
  }

  vi.stubGlobal("fetch", async () => {
    throw new Error("Fallo de red simulado");
  });
  const red = await fn(...structuredClone(args)).then(
    () => null,
    (e: unknown) => e,
  );
  expect(red).toBeInstanceOf(Error);
  expect((red as { status?: number }).status).toBeUndefined();
}
