"use client";

import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { equipos } from "../../lib/clienteNexo";
import { mensajeDeError } from "../../lib/errores";
import { equipoSchema } from "../../lib/formulario";
import type { Equipo, Heroe } from "../../../../packages/dominio/tipos";

// Paso 20 · Formulario con campos dinámicos (useFieldArray) y errores por campo.
const editorSchema = z.object({
  nombre: equipoSchema.shape.nombre,
  integrantes: z
    .array(z.object({ heroeId: z.number({ message: "Elige un héroe." }).int().positive("Elige un héroe.") }))
    .min(2, "Un equipo necesita al menos 2 héroes.")
    .max(4, "Un equipo admite hasta 4 héroes.")
    .refine((l) => new Set(l.map((i) => i.heroeId)).size === l.length, "No repitas héroes."),
});
type DatosEditor = z.infer<typeof editorSchema>;

type Props = {
  equipo: Equipo;
  heroes: Heroe[];
  token: string;
  onCancelar: () => void;
  onGuardado: (texto: string) => Promise<void>;
  onError: (error: unknown) => void;
};

const mismos = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i]);

export function EditorEquipo({ equipo, heroes, token, onCancelar, onGuardado, onError }: Props) {
  const [errorApi, setErrorApi] = useState("");
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DatosEditor>({
    resolver: zodResolver(editorSchema),
    defaultValues: { nombre: equipo.nombre, integrantes: equipo.integrantes.map((heroeId) => ({ heroeId })) },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "integrantes" });

  // Solo cambió el nombre → PATCH con ese campo. Cambiaron integrantes → PUT con todo.
  const guardar = handleSubmit(async (datos) => {
    setErrorApi("");
    const integrantes = datos.integrantes.map((i) => i.heroeId);
    try {
      const actualizado = mismos(integrantes, equipo.integrantes)
        ? await equipos.actualizar(token, equipo.id, { nombre: datos.nombre })
        : await equipos.reemplazar(token, equipo.id, { nombre: datos.nombre, integrantes });
      await onGuardado(`Equipo «${actualizado.nombre}» actualizado.`);
    } catch (e) {
      onError(e);
      setErrorApi(mensajeDeError(e));
    }
  });

  const idBase = `editor-${equipo.id}`;

  return (
    <form onSubmit={(e) => void guardar(e)} noValidate aria-label={`Editar ${equipo.nombre}`}>
      <div className="campo">
        <label htmlFor={`${idBase}-nombre`}>Nombre del equipo</label>
        <input
          id={`${idBase}-nombre`}
          {...register("nombre")}
          aria-invalid={Boolean(errors.nombre)}
          aria-describedby={errors.nombre ? `${idBase}-nombre-error` : undefined}
        />
        {errors.nombre && (
          <p id={`${idBase}-nombre-error`} className="error-campo">
            {errors.nombre.message}
          </p>
        )}
      </div>

      <fieldset className="campo">
        <legend>Integrantes</legend>
        {fields.map((campo, i) => (
          <div key={campo.id} className="acciones">
            <label htmlFor={`${idBase}-int-${i}`}>Integrante {i + 1}</label>
            <select
              id={`${idBase}-int-${i}`}
              {...register(`integrantes.${i}.heroeId`, { valueAsNumber: true })}
              aria-invalid={Boolean(errors.integrantes?.[i]?.heroeId)}
            >
              {heroes.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.nombre} · {h.rol} · {h.coste}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="boton-secundario"
              onClick={() => remove(i)}
              disabled={fields.length <= 2}
              aria-label={`Quitar integrante ${i + 1}`}
            >
              Quitar
            </button>
            {errors.integrantes?.[i]?.heroeId && (
              <p className="error-campo">{errors.integrantes[i]?.heroeId?.message}</p>
            )}
          </div>
        ))}
        {errors.integrantes?.root?.message && <p className="error-campo">{errors.integrantes.root.message}</p>}
        {errors.integrantes?.message && <p className="error-campo">{errors.integrantes.message}</p>}
        <button
          type="button"
          className="boton-secundario"
          onClick={() => append({ heroeId: heroes.find((h) => !fields.some((f) => f.heroeId === h.id))?.id ?? 0 })}
          disabled={fields.length >= 4}
        >
          Añadir integrante
        </button>
      </fieldset>

      {errorApi && <p role="alert">{errorApi}</p>}
      <div className="acciones">
        <button type="submit" className="boton-primario" disabled={isSubmitting}>
          {isSubmitting ? "Guardando…" : "Guardar cambios"}
        </button>
        <button type="button" className="boton-secundario" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
