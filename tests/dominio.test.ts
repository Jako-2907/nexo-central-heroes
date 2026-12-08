import { describe, expect, it, vi, afterEach } from "vitest";
import { filtrarHeroes, filtrarPorNombreYRol } from "../packages/dominio/filtrar";
import { comprobarRequisitos, estadisticasDe, resumirEquipo } from "../packages/dominio/resumir";
import { reclutar, sumarCreditos } from "../packages/dominio/reclutar";
import { etiquetaMision } from "../packages/dominio/etiqueta";
import { cargarJSON, conReintento, recorrerPaginas, ErrorHttp } from "../packages/dominio/cargar";
import { leerFiltros, serializarFiltros } from "../packages/dominio/filtros";
import { normalizarIds } from "../packages/dominio/normalizarIds";
import { revisarEntrega } from "../packages/dominio/revisarEntrega";
import { catalogoSchema, heroeSchema } from "../packages/dominio/esquemas";
import { ROLES, type Heroe, type Mision } from "../packages/dominio/tipos";

// Héroes reales del catálogo (ids 1, 2, 3 y 4).
const voltaria: Heroe = {
  id: 1,
  nombre: "Voltaria",
  rol: "Vanguardia",
  coste: 18,
  fuerza: 45,
  inteligencia: 50,
  velocidad: 40,
};
const orbita: Heroe = {
  id: 2,
  nombre: "Órbita",
  rol: "Control",
  coste: 25,
  fuerza: 58,
  inteligencia: 67,
  velocidad: 59,
};
const cobalto: Heroe = {
  id: 3,
  nombre: "Cobalto",
  rol: "Soporte",
  coste: 32,
  fuerza: 71,
  inteligencia: 84,
  velocidad: 78,
};
const bruma: Heroe = {
  id: 4,
  nombre: "Bruma",
  rol: "Vanguardia",
  coste: 39,
  fuerza: 84,
  inteligencia: 51,
  velocidad: 97,
};
const heroes = [voltaria, orbita, cobalto, bruma];

afterEach(() => vi.unstubAllGlobals());

describe("filtrar (paso 4)", () => {
  it("ignora mayúsculas y espacios", () => expect(filtrarHeroes(heroes, " BRUMA ").map((h) => h.id)).toEqual([4]));
  it("búsqueda vacía conserva todos", () => expect(filtrarHeroes(heroes, "")).toHaveLength(4));
  it("sin coincidencias devuelve []", () => expect(filtrarHeroes(heroes, "inexistente")).toEqual([]));
  it("combina nombre y rol", () => expect(filtrarPorNombreYRol(heroes, "", "Vanguardia")).toHaveLength(2));
});

describe("resumir (paso 5)", () => {
  it("equipo vacío", () => expect(resumirEquipo([])).toEqual({ coste: 0, potencia: 0, roles: [] }));
  it("coste 75 y potencia 184 con los tres primeros, como la API", () => {
    const r = resumirEquipo([voltaria, orbita, cobalto]);
    expect(r.coste).toBe(75);
    expect(r.potencia).toBe(184);
    expect(r.roles.sort()).toEqual(["Control", "Soporte", "Vanguardia"]);
  });
  it("redondea solo al final", () => {
    // 61.33 + 77.67 = 139 exacto; redondear cada media daría 61 + 78 = 139 también, pero
    // con Órbita dos veces: 122.67 → 123 (redondeando antes daría 122).
    expect(resumirEquipo([orbita, orbita]).potencia).toBe(123);
  });
  it("recorre las estadísticas de una ficha", () =>
    expect(estadisticasDe(voltaria)).toEqual([
      ["fuerza", 45],
      ["inteligencia", 50],
      ["velocidad", 40],
    ]));
  it("comprueba requisitos de la misión 1", () => {
    const mision: Mision = {
      id: 1,
      nombre: "Apagón",
      presupuesto: 100,
      objetivo: 180,
      rolesRequeridos: ["Vanguardia", "Control"],
    };
    expect(comprobarRequisitos([voltaria, orbita], mision).alcanzaObjetivo).toBe(false);
    const r = comprobarRequisitos([orbita, cobalto, bruma], mision);
    expect(r).toMatchObject({ cubreRoles: true, dentroDePresupuesto: true, alcanzaObjetivo: true, cumple: true });
    expect(comprobarRequisitos([cobalto, bruma], { ...mision, rolesRequeridos: ["Control"] }).rolesFaltantes).toEqual([
      "Control",
    ]);
  });
});

describe("reclutar y sumarCreditos (paso 6)", () => {
  it("añade sin mutar (Object.freeze detecta push)", () => {
    const base = Object.freeze([voltaria]) as Heroe[];
    const r = reclutar(base, orbita);
    expect(r).toHaveLength(2);
    expect(base).toHaveLength(1);
  });
  it("no duplica ni pasa de cuatro", () => {
    expect(reclutar([voltaria], voltaria)).toHaveLength(1);
    expect(reclutar(heroes, { ...voltaria, id: 5 })).toHaveLength(4);
  });
  it("rest suma cualquier cantidad", () => {
    expect(sumarCreditos(20, 30, 40)).toBe(90);
    expect(sumarCreditos()).toBe(0);
  });
});

describe("etiquetaMision (paso 7)", () => {
  it("valores por defecto con ??", () => expect(etiquetaMision()).toEqual({ nombre: "Sin misión", presupuesto: 100 }));
  it("conserva 0 y cadena vacía", () =>
    expect(etiquetaMision({ nombre: "", presupuesto: 0 })).toEqual({ nombre: "", presupuesto: 0 }));
});

describe("cargar (paso 8)", () => {
  it("devuelve el JSON y propaga signal", async () => {
    let recibida: AbortSignal | undefined;
    vi.stubGlobal("fetch", async (_u: string, o?: RequestInit) => {
      recibida = o?.signal ?? undefined;
      return { ok: true, status: 200, json: async () => ({ count: 18 }) };
    });
    const c = new AbortController();
    expect(await cargarJSON("/heroes", c.signal)).toEqual({ count: 18 });
    expect(recibida).toBe(c.signal);
  });
  it("rechaza un 404 con status", async () => {
    vi.stubGlobal("fetch", async () => ({ ok: false, status: 404, json: async () => ({}) }));
    await expect(cargarJSON("/404")).rejects.toMatchObject({ status: 404 });
  });
  it("una petición cancelada rechaza con AbortError", async () => {
    vi.stubGlobal(
      "fetch",
      (_u: string, o?: RequestInit) =>
        new Promise((_r, reject) =>
          o?.signal?.addEventListener("abort", () => reject(new DOMException("cancelada", "AbortError"))),
        ),
    );
    const c = new AbortController();
    const p = cargarJSON("/lento", c.signal);
    c.abort();
    await expect(p).rejects.toMatchObject({ name: "AbortError" });
  });
  it("reintenta errores 5xx y no los 4xx", async () => {
    let n = 0;
    const r = await conReintento(
      async () => {
        if (++n < 3) throw new ErrorHttp("caído", 503);
        return "ok";
      },
      { esperaMs: 1 },
    );
    expect(r).toBe("ok");
    let m = 0;
    await expect(
      conReintento(
        async () => {
          m++;
          throw new ErrorHttp("no", 404);
        },
        { esperaMs: 1 },
      ),
    ).rejects.toThrow();
    expect(m).toBe(1);
  });
  it("sigue next hasta null", async () => {
    const paginas = [
      { next: "p2", results: [1, 2] },
      { next: "p3", results: [3] },
      { next: null, results: [4] },
    ];
    expect(await recorrerPaginas(async (p) => paginas[p - 1]!)).toEqual([1, 2, 3, 4]);
  });
});

describe("filtros en la URL (paso 11)", () => {
  it("codifica ñ, espacios y &", () => {
    const p = new URLSearchParams(serializarFiltros("Raíz & Bruma", "Control"));
    expect(p.get("nombre")).toBe("Raíz & Bruma");
    expect(p.get("rol")).toBe("Control");
  });
  it("descarta roles desconocidos al leer", () =>
    expect(leerFiltros("nombre=x&rol=Hacker", ROLES)).toEqual({ nombre: "x", rol: "" }));
});

describe("validación del catálogo (paso 3)", () => {
  it("rechaza un coste como texto", () => {
    expect(heroeSchema.safeParse({ ...voltaria, coste: "18" }).success).toBe(false);
    expect(
      catalogoSchema.safeParse({ heroes: [{ ...voltaria, coste: "18" }], misiones: [], facciones: [], lugares: [] })
        .success,
    ).toBe(false);
  });
  it("acepta un héroe válido", () => expect(heroeSchema.safeParse(voltaria).success).toBe(true));
});

describe("normalizarIds (paso 26)", () => {
  it("no convierte strings ni booleanos y elimina duplicados", () => {
    const v = Object.freeze([2, "2", 0, -3, 1.5, true, NaN, 2, 9]);
    expect(normalizarIds(v)).toEqual([2, 9]);
  });
  it("no array → []", () => {
    expect(normalizarIds(null)).toEqual([]);
    expect(normalizarIds({})).toEqual([]);
  });
  it("conserva el orden", () => expect(normalizarIds([7, 3, 7, 4])).toEqual([7, 3, 4]));
  it("la propuesta de IA falla el mismo caso", () => {
    const propuestaIA = (valor: unknown[]) => valor.map(Number).filter(Boolean);
    expect(propuestaIA([2, "2", 0, -3, 1.5, true, 2, 9])).not.toEqual([2, 9]);
  });
});

describe("revisarEntrega (paso 29)", () => {
  const base = Array.from({ length: 29 }, (_, i) => ({ paso: i + 1, ruta: `r${i}`, simbolo: "f", prueba: "npm test" }));
  it("29 completas → lista", () => expect(revisarEntrega(base)).toEqual({ lista: true, faltantes: [] }));
  it("detecta faltantes, duplicados y vacíos", () => {
    expect(revisarEntrega(base.filter((e) => ![12, 19].includes(e.paso)))).toEqual({
      lista: false,
      faltantes: [12, 19],
    });
    expect(revisarEntrega([...base, base[11]!])).toEqual({ lista: false, faltantes: [12] });
    expect(revisarEntrega(base.map((e) => (e.paso === 29 ? { ...e, prueba: " " } : e)))).toEqual({
      lista: false,
      faltantes: [29],
    });
  });
});
