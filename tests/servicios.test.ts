import { afterEach, describe, it, vi } from "vitest";
import { apiCaso } from "./apiSimulada";
import { crearEquipo, obtenerHeroe, obtenerHeroes } from "../apps/web/lib/servicios";
import * as op from "../apps/web/lib/operaciones";
import * as auth from "../apps/web/lib/autenticacion";
import { cargarCatalogoServidor } from "../apps/web/lib/catalogoServidor";

afterEach(() => vi.unstubAllGlobals());

const T = "token-prueba";
const equipo = { nombre: "Equipo sur", integrantes: [2, 4] };
const asignacion = { equipoId: 83, misionId: 2 };

describe("paso 17 · servicios web", () => {
  it("obtenerHeroes conserva la página", () =>
    apiCaso(obtenerHeroes, [2], "GET", "/heroes?pagina=2", undefined, undefined, {
      count: 19,
      next: null,
      previous: "?pagina=1",
      results: [{ id: 91, nombre: "Lumbre" }],
    }));
  it("obtenerHeroe usa el ID", () =>
    apiCaso(obtenerHeroe, [37], "GET", "/heroes/37", undefined, undefined, { id: 37, nombre: "Raíz" }));
  it("crearEquipo envía token y datos", () =>
    apiCaso(crearEquipo, [T, equipo], "POST", "/equipos", T, equipo, { id: 83, ...equipo }));
});

describe("paso 18 · los doce métodos REST", () => {
  it("listarEquipos", () => apiCaso(op.listarEquipos, [T], "GET", "/equipos", T, undefined, [{ id: 83 }]));
  it("obtenerEquipo", () => apiCaso(op.obtenerEquipo, [T, 83], "GET", "/equipos/83", T, undefined, { id: 83 }));
  it("crearEquipo", () => apiCaso(op.crearEquipo, [T, equipo], "POST", "/equipos", T, equipo, { id: 83 }));
  it("reemplazarEquipo (PUT)", () =>
    apiCaso(op.reemplazarEquipo, [T, 83, equipo], "PUT", "/equipos/83", T, equipo, { id: 83 }));
  it("actualizarEquipo (PATCH)", () =>
    apiCaso(
      op.actualizarEquipo,
      [T, 83, { nombre: "Nuevo" }],
      "PATCH",
      "/equipos/83",
      T,
      { nombre: "Nuevo" },
      { id: 83 },
    ));
  it("eliminarEquipo (204 sin JSON)", () =>
    apiCaso(op.eliminarEquipo, [T, 83], "DELETE", "/equipos/83", T, undefined, undefined));
  it("listarAsignaciones", () =>
    apiCaso(op.listarAsignaciones, [T], "GET", "/asignaciones", T, undefined, [{ id: 5 }]));
  it("obtenerAsignacion", () =>
    apiCaso(op.obtenerAsignacion, [T, 5], "GET", "/asignaciones/5", T, undefined, { id: 5 }));
  it("crearAsignacion", () =>
    apiCaso(op.crearAsignacion, [T, asignacion], "POST", "/asignaciones", T, asignacion, { id: 5 }));
  it("reemplazarAsignacion (PUT)", () =>
    apiCaso(op.reemplazarAsignacion, [T, 5, asignacion], "PUT", "/asignaciones/5", T, asignacion, { id: 5 }));
  it("actualizarAsignacion (PATCH)", () =>
    apiCaso(
      op.actualizarAsignacion,
      [T, 5, { misionId: 3 }],
      "PATCH",
      "/asignaciones/5",
      T,
      { misionId: 3 },
      { id: 5 },
    ));
  it("eliminarAsignacion (204 sin JSON)", () =>
    apiCaso(op.eliminarAsignacion, [T, 5], "DELETE", "/asignaciones/5", T, undefined, undefined));
});

describe("paso 19 · autenticación", () => {
  const c = { usuario: "estudiante_prueba", clave: "clave-solo-fixture" };
  const s = {
    token: "nuevo",
    expiraEn: "2030-01-01T00:00:00.000Z",
    usuario: { id: 8, usuario: c.usuario, rol: "operador" },
  };
  it("registrarUsuario", () => apiCaso(auth.registrarUsuario, [c], "POST", "/auth/registro", undefined, c, s));
  it("iniciarSesion", () => apiCaso(auth.iniciarSesion, [c], "POST", "/auth/login", undefined, c, s));
  it("obtenerUsuarioActual", () => apiCaso(auth.obtenerUsuarioActual, [T], "GET", "/auth/me", T, undefined, s.usuario));
  it("cerrarSesion (204)", () => apiCaso(auth.cerrarSesion, [T], "POST", "/auth/logout", T, undefined, undefined));
});

describe("paso 16 · catálogo en el servidor", () => {
  it("usa la URL recibida, normaliza la barra y no-store", () =>
    apiCaso(
      cargarCatalogoServidor,
      ["https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/"],
      "GET",
      "/catalogo",
      undefined,
      undefined,
      { heroes: [{ id: 88 }] },
      { cache: "no-store" },
    ));
});
