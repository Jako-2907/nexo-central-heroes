import { afterEach, describe, expect, it, vi } from "vitest";
import { comprobarPublicacion } from "../scripts/comprobarPublicacion";

afterEach(() => vi.unstubAllGlobals());

describe("paso 28 · comprobarPublicacion", () => {
  it.each([
    [200, 200],
    [404, 200],
    [200, 503],
    [null, 200],
    [200, null],
  ] as const)("frontend %s · api %s", async (frontend, api) => {
    const urls: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      urls.push(String(url));
      const status = String(url).includes("/salud") ? api : frontend;
      if (status === null) throw new Error("red");
      return { status };
    });
    expect(await comprobarPublicacion("https://frontend.test/", "https://api.test/api/nexo/v2/")).toEqual({
      lista: frontend === 200 && api === 200,
      frontend,
      api,
    });
    expect(urls.sort()).toEqual(["https://api.test/api/nexo/v2/salud", "https://frontend.test/catalogo"]);
  });
});
