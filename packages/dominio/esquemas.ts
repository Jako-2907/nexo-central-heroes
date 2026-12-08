import { z } from "zod";
import type { Catalogo, Heroe, Mision, Pagina, Sesion, Usuario, Asignacion, Lugar } from "./tipos";

// Paso 3 · Validación en ejecución del JSON externo. TypeScript desaparece al compilar;
// estos esquemas comprueban que la respuesta real tiene la forma del contrato.

const entero = z.number().int();
const enteroPositivo = entero.positive();

export const arteSchema = z.object({
  retrato: z.string().min(1),
  cuerpoCompleto: z.string().min(1).optional(),
  columna: entero.nonnegative(),
  fila: entero.nonnegative(),
  columnas: enteroPositivo,
  filas: enteroPositivo,
});

export const heroeSchema = z.object({
  id: enteroPositivo,
  nombre: z.string().min(1),
  rol: z.string().min(1),
  coste: z.number().nonnegative(),
  fuerza: z.number(),
  inteligencia: z.number(),
  velocidad: z.number(),
  slug: z.string().optional(),
  faccionId: enteroPositivo.optional(),
  poder: z.string().optional(),
  descripcion: z.string().optional(),
  arte: arteSchema.optional(),
}) satisfies z.ZodType<Heroe>;

export const misionSchema = z.object({
  id: enteroPositivo,
  nombre: z.string().min(1),
  presupuesto: z.number(),
  objetivo: z.number(),
  rolesRequeridos: z.array(z.string()),
  lugarId: enteroPositivo.optional(),
  riesgo: z.string().optional(),
  descripcion: z.string().optional(),
}) satisfies z.ZodType<Mision>;

export const lugarSchema = z.object({ id: enteroPositivo, nombre: z.string() }) satisfies z.ZodType<Lugar>;

export const catalogoSchema = z.object({
  heroes: z.array(heroeSchema),
  misiones: z.array(misionSchema),
  facciones: z.array(z.object({ id: enteroPositivo, nombre: z.string() })),
  lugares: z.array(lugarSchema),
}) satisfies z.ZodType<Catalogo>;

// Esquema genérico de página: recibe el esquema del elemento.
export function paginaSchema<T>(item: z.ZodType<T>): z.ZodType<Pagina<T>> {
  return z.object({
    count: entero.nonnegative(),
    next: z.string().nullable(),
    previous: z.string().nullable(),
    results: z.array(item),
  });
}

export const usuarioSchema = z.object({
  id: enteroPositivo,
  usuario: z.string(),
  rol: z.enum(["operador", "coordinador"]),
}) satisfies z.ZodType<Usuario>;

export const sesionSchema = z.object({
  token: z.string().min(1),
  expiraEn: z.string(),
  usuario: usuarioSchema,
}) satisfies z.ZodType<Sesion>;

export const asignacionSchema = z.object({
  id: enteroPositivo,
  usuarioId: enteroPositivo,
  equipoId: enteroPositivo,
  misionId: enteroPositivo,
}) satisfies z.ZodType<Asignacion>;

// Valida y devuelve datos tipados; si no cumplen, lanza Error("Respuesta inválida").
export function validar<T>(esquema: z.ZodType<T>, valor: unknown): T {
  const r = esquema.safeParse(valor);
  if (!r.success) throw new Error("Respuesta inválida");
  return r.data;
}
