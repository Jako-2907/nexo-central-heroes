import { API_NEXO } from "./config";

// Error de una respuesta HTTP no exitosa. Conserva el status numérico, el código y el
// mensaje que envía la API docente ({ error: { codigo, mensaje } }).
export class ErrorApi extends Error {
  readonly status: number;
  readonly codigo?: string;
  readonly reintentarEn?: number;

  constructor(message: string, status: number, codigo?: string, reintentarEn?: number) {
    super(message);
    this.name = "ErrorApi";
    this.status = status;
    this.codigo = codigo;
    this.reintentarEn = reintentarEn;
  }
}

export const esErrorApi = (e: unknown): e is ErrorApi =>
  e instanceof Error && typeof (e as { status?: unknown }).status === "number";

type Metodo = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type Opciones = {
  metodo?: Metodo;
  token?: string;
  cuerpo?: unknown;
  cache?: RequestCache;
  signal?: AbortSignal;
  base?: string;
};

function leerMensaje(json: unknown, status: number): { mensaje: string; codigo?: string } {
  if (typeof json === "object" && json !== null && "error" in json) {
    const error = (json as { error: unknown }).error;
    if (typeof error === "object" && error !== null) {
      const { mensaje, codigo } = error as { mensaje?: unknown; codigo?: unknown };
      return {
        mensaje: typeof mensaje === "string" ? mensaje : `HTTP ${status}`,
        codigo: typeof codigo === "string" ? codigo : undefined,
      };
    }
  }
  return { mensaje: `HTTP ${status}` };
}

// Única función que habla con la API. Distingue tres resultados:
//  - éxito: devuelve el JSON (o undefined en 204, sin leer el cuerpo);
//  - HTTP fallido: rechaza con ErrorApi (status + mensaje de la API);
//  - red: rechaza con Error sin status.
export async function solicitar(ruta: string, opciones: Opciones = {}): Promise<unknown> {
  const { metodo = "GET", token, cuerpo, cache, signal, base = API_NEXO } = opciones;
  const headers = new Headers();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const init: RequestInit = { method: metodo, headers, signal: signal ?? AbortSignal.timeout(15_000) };
  if (cuerpo !== undefined) {
    headers.set("Content-Type", "application/json");
    init.body = JSON.stringify(cuerpo);
  }
  if (cache) init.cache = cache;

  let respuesta: Response;
  try {
    respuesta = await fetch(`${base.replace(/\/+$/, "")}${ruta}`, init);
  } catch (error) {
    if (signal?.aborted) throw error;
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new Error("La API tardó demasiado en responder. Inténtalo de nuevo.", { cause: error });
    }
    throw new Error("Sin conexión con la API. Revisa tu red e inténtalo de nuevo.", { cause: error });
  }

  if (!respuesta.ok) {
    let json: unknown = null;
    try {
      json = await respuesta.json();
    } catch {
      // Cuerpo vacío o no JSON: se conserva solo el status.
    }
    const { mensaje, codigo } = leerMensaje(json, respuesta.status);
    const retry = Number(respuesta.headers?.get?.("Retry-After"));
    throw new ErrorApi(mensaje, respuesta.status, codigo, Number.isFinite(retry) && retry > 0 ? retry : undefined);
  }
  if (respuesta.status === 204) return undefined;
  return respuesta.json();
}
