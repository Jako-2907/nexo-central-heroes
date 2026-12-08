// Paso 8 · Funciones síncronas y asíncronas.

export class ErrorHttp extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ErrorHttp";
    this.status = status;
  }
}

// Petición asíncrona cancelable: propaga `signal` y rechaza si la respuesta no es 2xx.
// El genérico no valida: la validación en ejecución se hace con los esquemas de esquemas.ts.
export async function cargarJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new ErrorHttp(`No pudimos cargar ${url} (HTTP ${response.status})`, response.status);
  return (await response.json()) as T;
}

const esperar = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(signal.reason);
    });
  });

// Reintenta errores de red o 5xx con espera creciente. No reintenta 4xx ni cancelaciones.
export async function conReintento<T>(
  tarea: () => Promise<T>,
  { intentos = 3, esperaMs = 300, signal }: { intentos?: number; esperaMs?: number; signal?: AbortSignal } = {},
): Promise<T> {
  let ultimo: unknown;
  for (let i = 0; i < intentos; i++) {
    try {
      return await tarea();
    } catch (error) {
      ultimo = error;
      const status = error instanceof ErrorHttp ? error.status : undefined;
      const reintentable = !signal?.aborted && (status === undefined || status >= 500);
      if (!reintentable || i === intentos - 1) break;
      await esperar(esperaMs * 2 ** i, signal);
    }
  }
  throw ultimo;
}

// Carga en paralelo recursos independientes. Si uno falla, falla el conjunto.
export async function cargarEnParalelo<A, B>(a: () => Promise<A>, b: () => Promise<B>): Promise<[A, B]> {
  return Promise.all([a(), b()]);
}

// Recorre una colección paginada siguiendo `next` hasta null.
export async function recorrerPaginas<T>(
  obtenerPagina: (pagina: number) => Promise<{ next: string | null; results: T[] }>,
): Promise<T[]> {
  const todos: T[] = [];
  let pagina = 1;
  for (;;) {
    const actual = await obtenerPagina(pagina);
    todos.push(...actual.results);
    if (actual.next === null) return todos;
    pagina += 1;
  }
}

// Puntuación síncrona: depende solo de sus argumentos, sin esperar a nada.
export function puntuar(estadisticas: number[]): number {
  return estadisticas.reduce((a, b) => a + b, 0) / (estadisticas.length || 1);
}
