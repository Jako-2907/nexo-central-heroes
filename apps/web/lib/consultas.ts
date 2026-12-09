import { API_NEXO } from "./config";
import { ErrorApi } from "./http";

// Paso 22 · GraphQL. Solo consumimos el endpoint de la docente: no hay esquema ni resolvers aquí.

export type MisionGraphql = {
  nombre: string;
  lugar: { nombre: string };
  heroes: { id: number; nombre: string; rol: string }[];
};

export type AsignacionGraphql = { id: number; equipoId: number; misionId: number };

const CONSULTA_MISION = /* GraphQL */ `
  query Mision($id: Int!) {
    mision(id: $id) {
      nombre
      lugar {
        nombre
      }
      heroes {
        id
        nombre
        rol
      }
    }
  }
`;

const MUTACION_ASIGNAR = /* GraphQL */ `
  mutation Asignar($input: AsignarInput!) {
    asignarEquipo(input: $input) {
      id
      equipoId
      misionId
    }
  }
`;

type ErrorGraphql = { message?: unknown; extensions?: { status?: unknown; code?: unknown } };

async function ejecutar<T>(
  query: string,
  variables: Record<string, unknown>,
  campo: string,
  token?: string,
): Promise<T> {
  const headers = new Headers({ "Content-Type": "application/json" });
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let respuesta: Response;
  try {
    respuesta = await fetch(`${API_NEXO}/graphql`, {
      method: "POST",
      headers,
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(15_000),
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error("GraphQL tardó demasiado en responder. Inténtalo de nuevo.", { cause: error });
    }
    throw new Error("Sin conexión con la API GraphQL.", { cause: error });
  }
  if (!respuesta.ok) throw new ErrorApi(`GraphQL respondió HTTP ${respuesta.status}`, respuesta.status);
  const json = (await respuesta.json()) as { data?: Record<string, unknown> | null; errors?: ErrorGraphql[] };
  // HTTP 200 no garantiza éxito: los errores de dominio llegan en `errors`.
  const primero = json.errors?.[0];
  if (primero) {
    const mensaje = typeof primero.message === "string" ? primero.message : "Error de GraphQL";
    const status = primero.extensions?.status;
    if (typeof status === "number") throw new ErrorApi(mensaje, status, String(primero.extensions?.code ?? ""));
    throw new Error(mensaje);
  }
  const valor = json.data?.[campo];
  if (valor === undefined || valor === null) throw new Error("Respuesta inválida");
  return valor as T;
}

// Pública: misión con su lugar y los héroes del catálogo que cubren los roles requeridos.
export async function consultarMision(id: number): Promise<MisionGraphql> {
  return ejecutar<MisionGraphql>(CONSULTA_MISION, { id }, "mision");
}

// Autenticada: asigna un equipo propio a una misión.
export async function asignarEquipo(
  token: string,
  input: { equipoId: number; misionId: number },
): Promise<AsignacionGraphql> {
  return ejecutar<AsignacionGraphql>(MUTACION_ASIGNAR, { input }, "asignarEquipo", token);
}
