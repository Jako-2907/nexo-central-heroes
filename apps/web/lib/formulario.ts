import { z } from "zod";

// Paso 20 · Formularios complejos.
export const equipoSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "El nombre necesita al menos 3 caracteres.")
    .max(60, "El nombre admite hasta 60 caracteres."),
  integrantes: z
    .array(z.number().int().positive("Elige un héroe válido."))
    .min(2, "Un equipo necesita al menos 2 héroes.")
    .max(4, "Un equipo admite hasta 4 héroes.")
    .refine((ids) => new Set(ids).size === ids.length, "No repitas héroes."),
});

export type DatosEquipo = z.infer<typeof equipoSchema>;

// FormData → datos del contrato. getAll lee todos los campos "integrantes".
export function leerFormulario(form: FormData) {
  const datos = {
    nombre: String(form.get("nombre") ?? ""),
    integrantes: form.getAll("integrantes").map((v) => Number(v)),
  };
  return equipoSchema.safeParse(datos);
}

export const credencialesSchema = z.object({
  usuario: z.string().regex(/^[a-z0-9_-]{3,40}$/, "De 3 a 40: minúsculas sin tildes, números, guion o guion bajo."),
  clave: z.string().min(10, "La clave necesita al menos 10 caracteres.").max(128, "Máximo 128 caracteres."),
});

export const misionEntradaSchema = z.object({
  nombre: z.string().trim().min(3, "Mínimo 3 caracteres.").max(60, "Máximo 60 caracteres."),
  lugarId: z.number({ message: "Elige un lugar." }).int().positive("Elige un lugar."),
  presupuesto: z
    .number({ message: "Escribe un número." })
    .int("Usa un entero.")
    .min(1, "Mínimo 1.")
    .max(1000, "Máximo 1000."),
  objetivo: z
    .number({ message: "Escribe un número." })
    .int("Usa un entero.")
    .min(1, "Mínimo 1.")
    .max(400, "Máximo 400."),
  rolesRequeridos: z
    .array(z.enum(["Vanguardia", "Control", "Soporte"]))
    .min(1, "Elige al menos un rol.")
    .max(3)
    .refine((r) => new Set(r).size === r.length, "Sin roles repetidos."),
});

export type DatosMision = z.infer<typeof misionEntradaSchema>;
